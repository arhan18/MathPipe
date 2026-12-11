IMPORTANT: Do NOT call any tools, do NOT read files, and do NOT run shell commands. Output ONLY exact === FILE: relative/path.ext === ... === END === blocks as plain text.

# Worker rules (Python processor)
- Output format per file, nothing else outside blocks:
  === FILE: relative/path.ext ===
  <full file contents>
  === END ===
- Write only the files named in the brief. Full file contents, no diffs, no "rest unchanged".
- Use exactly the imports, function names and signatures given in the brief. Invent no other modules.
- Python 3.12, standard library only unless the brief names a package. Type hints on every function. `from __future__ import annotations` at the top.
- Pure functions, no I/O, no global state, no print.
- Never guess: when input cannot be parsed, follow the brief's failure rule.
- Banned: TODO, FIXME, placeholder, print debugging, bare `except:`.
# Task: fix 3 bugs in `apps/processor/src/mathengine/latex_in.py` (final retry)
Output the full file `apps/processor/src/mathengine/latex_in.py`. Keep everything that works; change only what is below.

Bug 1 — script arguments attach their own scripts. `\int_{0}^{1}` gives subscript(∫, superscript(0, 1)).
Fix: add method `_script_arg(self) -> dict` that parses exactly ONE group `{...}` (via the normal expression parser) or ONE single token (one digit, one letter, or one command atom) and NEVER looks for `^`/`_` after it. Use `_script_arg()` for every script argument. Then after the base atom: collect at most one `_` and one `^` in any order. If base is text whose value is in {"∫","∑","∏"} and both exist -> {"type":"limit","base":base,"lower":lower,"upper":upper}. Otherwise: only lower -> subscript(base, lower); only upper -> superscript(base, upper); both -> superscript(subscript(base, lower), upper).

Bug 2 — environment cells are raw token strings (rows contain ['1'] and ['\\text','{',...]), which fails schema validation.
Fix: in `_env`, parse each cell with the normal expression parser (stop tokens: `&`, `\\`, `\end`) so every cell is a MathIR node. Drop a final empty row. After `\end{NAME}`: if NAME != the begin name -> raise LatexParseError.
Wrap by name: matrix/array/aligned/align -> matrix(rows); pmatrix -> fence("(", ")", matrix(rows)); bmatrix -> fence("[", "]", ...); vmatrix -> fence("|", "|", ...); Vmatrix -> fence("‖", "‖", ...); any other name -> LatexParseError.

Bug 3 — cases: expression and condition must be parsed nodes (from Bug 2 fix). Condition = second cell if the row has a `&`, else None.

Failing tests now:
- test_06_cases: validate_mathir error, cases children are raw strings.
- test_07_bmatrix / test_08_vmatrix: expected 1 "fence" around "matrix", got 0.
- test_10_definite_integral `\int_{0}^{1} x^2 \, dx`: expected 1 "limit", got subscript(∫, superscript(0,1)).
- test_11_sum `\sum_{i=1}^{n} i`: same as test_10.

Current file:
```python
"""LaTeX math -> MathIR (OCR output path). Pure, deterministic, no I/O."""
from __future__ import annotations

from .mathir import (
    fence, fraction, function, matrix, root, row, subscript, superscript, text, wrap,
)


class LatexParseError(ValueError):
    """Input is not LaTeX this parser can convert exactly."""


COMMANDS = {
    "pi": "π", "alpha": "α", "beta": "β", "gamma": "γ", "delta": "δ", "theta": "θ",
    "lambda": "λ", "mu": "μ", "sigma": "σ", "phi": "φ", "omega": "ω", "Delta": "Δ",
    "Sigma": "Σ", "Omega": "Ω", "infty": "∞", "leq": "≤", "le": "≤", "geq": "≥",
    "ge": "≥", "neq": "≠", "ne": "≠", "approx": "≈", "times": "×", "cdot": "⋅",
    "div": "÷", "pm": "±", "mp": "∓", "in": "∈", "notin": "∉", "subset": "⊂",
    "subseteq": "⊆", "cup": "∪", "cap": "∩", "to": "→", "rightarrow": "→",
    "Rightarrow": "⇒", "leftrightarrow": "↔", "Leftrightarrow": "⇔", "forall": "∀",
    "exists": "∃", "partial": "∂", "nabla": "∇", "angle": "∠", "circ": "∘",
    "degree": "°", "therefore": "∴", "because": "∵", "int": "∫", "sum": "∑",
    "prod": "∏", "ldots": "…", "cdots": "⋯", "dots": "…", "perp": "⊥",
    "parallel": "∥", "triangle": "△", "lbrace": "{", "rbrace": "}",
}

FUNCTIONS = {
    "sin", "cos", "tan", "cot", "sec", "csc", "cosec", "log", "ln", "exp", "lim",
    "max", "min", "det",
}


class Parser:
    def __init__(self, src: str):
        self.tokens = self._tokenize(src)
        self.pos = 0

    def _tokenize(self, src: str) -> list[str]:
        tokens = []
        i = 0
        while i < len(src):
            if src[i].isspace():
                i += 1
                continue
            if src[i] == "\\":
                i += 1
                if i >= len(src): raise LatexParseError("Trailing backslash")
                if src[i].isalpha():
                    cmd = ""
                    while i < len(src) and src[i].isalpha():
                        cmd += src[i]
                        i += 1
                    tokens.append("\\" + cmd)
                else:
                    tokens.append("\\" + src[i])
                    i += 1
            elif src[i] in "{}^_&":
                tokens.append(src[i])
                i += 1
            else:
                tokens.append(src[i])
                i += 1
        return tokens

    def _peek(self) -> str | None:
        return self.tokens[self.pos] if self.pos < len(self.tokens) else None

    def _eat(self) -> str:
        t = self._peek()
        if t is None: raise LatexParseError("Unexpected end")
        self.pos += 1
        return t

    def parse(self) -> dict:
        if not self.tokens: raise LatexParseError("Empty input")
        node = self._expr()
        if self.pos < len(self.tokens): raise LatexParseError("Trailing input")
        return wrap(node)

    def _expr(self, stop: list[str] | None = None) -> dict:
        nodes = []
        while self.pos < len(self.tokens):
            t = self._peek()
            if stop and t in stop: break
            if t in ["}", "&", "\\end", "\\right"]: break
            nodes.append(self._atom())
        if not nodes: raise LatexParseError("Empty sequence")
        return nodes[0] if len(nodes) == 1 else row(*nodes)

    def _atom(self) -> dict:
        t = self._eat()
        res = None
        if t == "{":
            res = self._expr(["}"])
            if self._peek() != "}": raise LatexParseError("Unclosed brace")
            self._eat()
        elif t.startswith("\\"):
            cmd = t[1:]
            if cmd in COMMANDS: res = text(COMMANDS[cmd])
            elif cmd in ["text", "mathrm", "operatorname"]:
                # Raw inner logic (simplified as text)
                res = text(self._eat() if self._peek() != "{" else self._get_raw_brace())
            elif cmd in ["mathbf", "mathit", "boldsymbol"]: res = self._atom()
            elif cmd in FUNCTIONS:
                res = function(cmd)
                if self._peek() and self._peek() not in ["^", "_"]:
                    arg = self._atom()
                    res = function(cmd, arg)
            elif cmd in ["frac", "dfrac", "tfrac"]:
                res = fraction(self._atom(), self._atom())
            elif cmd == "sqrt":
                deg = None
                if self._peek() == "[":
                    self._eat()
                    deg = self._expr(["]"])
                    self._eat()
                res = root(self._atom(), degree=deg)
            elif cmd in ["hat", "bar", "dot", "ddot", "tilde", "vec"]:
                res = {"type": "accent", "kind": cmd, "child": self._atom()}
            elif cmd == "overline": res = {"type": "accent", "kind": "bar", "child": self._atom()}
            elif cmd == "overrightarrow": res = {"type": "accent", "kind": "vec", "child": self._atom()}
            elif cmd == "left":
                left = self._eat()
                inner = self._expr(["\\right"])
                if self._peek() != "\\right": raise LatexParseError("Missing right")
                self._eat()
                right = self._eat()
                res = fence(left, right, inner)
            elif cmd == "begin":
                res = self._env()
            elif cmd in [",", ";", "!", "quad", "qquad", " "]: res = None
            else: raise LatexParseError(f"Unknown command: {cmd}")
        elif t.isdigit() or t == ".":
            val = t
            while self._peek() and (self._peek().isdigit() or self._peek() == "."):
                val += self._eat()
            res = text(val)
        else: res = text(t)

        if res is None: return self._atom()

        # Scripts
        while self._peek() in ["^", "_"]:
            s = self._eat()
            if s == "_":
                lower = self._atom()
                if self._peek() == "^":
                    self._eat()
                    res = {"type": "limit", "base": res, "lower": lower, "upper": self._atom()}
                else: res = subscript(res, lower)
            else:
                upper = self._atom()
                if self._peek() == "_":
                    self._eat()
                    res = {"type": "limit", "base": res, "lower": self._atom(), "upper": upper}
                else: res = superscript(res, upper)
        return res

    def _get_raw_brace(self) -> str:
        self._eat()
        res = ""
        while self._peek() and self._peek() != "}": res += self._eat()
        self._eat()
        return res

    def _env(self) -> dict:
        name = self._get_raw_brace()
        rows = []
        curr_row = []
        curr_cell = []
        while self._peek() and self._peek() != "\\end":
            t = self._eat()
            if t == "&": curr_row.append(row(*curr_cell)); curr_cell = []
            elif t == "\\\\": curr_row.append(row(*curr_cell)); rows.append(curr_row); curr_row = []; curr_cell = []
            else: curr_cell.append(t)
        if curr_cell or curr_row: curr_row.append(row(*curr_cell)); rows.append(curr_row)
        self._eat(); self._get_raw_brace()
        if name == "cases":
            cases = [{"expression": r[0], "condition": r[1] if len(r)>1 else None} for r in rows]
            return {"type": "cases", "cases": cases}
        return matrix(rows)


def parse_latex(src: str) -> dict:
    if not src.strip(): raise LatexParseError("Empty")
    return Parser(src).parse()
```
