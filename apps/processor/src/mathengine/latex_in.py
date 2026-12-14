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
    def __init__(self, src: str) -> None:
        self.tokens = self._tokenize(src)
        self.pos = 0

    def _tokenize(self, src: str) -> list[str]:
        tokens: list[str] = []
        i = 0
        while i < len(src):
            if src[i].isspace():
                i += 1
                continue
            if src[i] == "\\":
                i += 1
                if i >= len(src):
                    raise LatexParseError("Trailing backslash")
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
        if t is None:
            raise LatexParseError("Unexpected end")
        self.pos += 1
        return t

    def parse(self) -> dict:
        if not self.tokens:
            raise LatexParseError("Empty input")
        node = self._expr()
        if self.pos < len(self.tokens):
            raise LatexParseError("Trailing input")
        return wrap(node)

    def _expr(self, stop: list[str] | None = None) -> dict:
        nodes: list[dict] = []
        while self.pos < len(self.tokens):
            t = self._peek()
            if stop and t in stop:
                break
            if t in ["}", "&", "\\end", "\\right"]:
                break
            nodes.append(self._atom())
        if not nodes:
            raise LatexParseError("Empty sequence")
        return nodes[0] if len(nodes) == 1 else row(*nodes)

    def _parse_command(self, cmd: str) -> dict | None:
        if cmd in ["{", "}", "|", "%", "$", "#", "&", "_"]:
            mapping = {"{": "{", "}": "}", "|": "‖", "%": "%", "$": "$", "#": "#", "&": "&", "_": "_"}
            return text(mapping[cmd])
        if cmd in COMMANDS:
            return text(COMMANDS[cmd])
        if cmd in ["text", "mathrm", "operatorname"]:
            return text(self._eat() if self._peek() != "{" else self._get_raw_brace())
        if cmd in ["mathbf", "mathit", "boldsymbol"]:
            return self._atom()
        if cmd in FUNCTIONS:
            res = function(cmd)
            if self._peek() and self._peek() not in ["^", "_"]:
                arg = self._atom()
                res = function(cmd, arg)
            return res
        if cmd in ["frac", "dfrac", "tfrac"]:
            return fraction(self._atom(), self._atom())
        if cmd == "sqrt":
            deg = None
            if self._peek() == "[":
                self._eat()
                deg = self._expr(["]"])
                if self._peek() != "]":
                    raise LatexParseError("Unclosed bracket")
                self._eat()
            return root(self._atom(), degree=deg)
        if cmd in ["hat", "bar", "dot", "ddot", "tilde", "vec"]:
            return {"type": "accent", "kind": cmd, "child": self._atom()}
        if cmd == "overline":
            return {"type": "accent", "kind": "bar", "child": self._atom()}
        if cmd == "overrightarrow":
            return {"type": "accent", "kind": "vec", "child": self._atom()}
        if cmd == "left":
            left = self._eat()
            if left in ("\\{", "\\lbrace"):
                left = "{"
            inner = self._expr(["\\right"])
            if self._peek() != "\\right":
                raise LatexParseError("Missing right")
            self._eat()
            right = self._eat()
            if right in ("\\}", "\\rbrace"):
                right = "}"
            return fence(left, right, inner)
        if cmd == "begin":
            return self._env()
        if cmd in [",", ";", "!", "quad", "qquad", " ", ":"]:
            return None
        raise LatexParseError(f"Unknown command: {cmd}")

    def _script_arg(self) -> dict:
        if self._peek() == "{":
            self._eat()
            res = self._expr(["}"])
            if self._peek() != "}":
                raise LatexParseError("Unclosed brace")
            self._eat()
            return res
        t = self._eat()
        if t in ["}", "&", "^", "_"]:
            raise LatexParseError(f"Unexpected token in script: {t}")
        if t.startswith("\\"):
            res = self._parse_command(t[1:])
            if res is None:
                return self._script_arg()
            return res
        return text(t)

    def _atom(self) -> dict:
        t = self._eat()
        res: dict | None = None
        if t == "{":
            res = self._expr(["}"])
            if self._peek() != "}":
                raise LatexParseError("Unclosed brace")
            self._eat()
        elif t.startswith("\\"):
            res = self._parse_command(t[1:])
        elif t.isdigit() or t == ".":
            val = t
            while self._peek() and (self._peek().isdigit() or self._peek() == "."):
                val += self._eat()
            res = text(val)
        else:
            res = text(t)

        if res is None:
            return self._atom()

        lower: dict | None = None
        upper: dict | None = None
        while self._peek() in ["^", "_"]:
            if self._peek() == "_":
                if lower is not None:
                    break
                self._eat()
                lower = self._script_arg()
            else:
                if upper is not None:
                    break
                self._eat()
                upper = self._script_arg()

        if lower is not None or upper is not None:
            if (
                lower is not None
                and upper is not None
                and res.get("type") == "text"
                and res.get("value") in {"∫", "∑", "∏"}
            ):
                return {"type": "limit", "base": res, "lower": lower, "upper": upper}
            if lower is not None and upper is not None:
                return superscript(subscript(res, lower), upper)
            if lower is not None:
                return subscript(res, lower)
            if upper is not None:
                return superscript(res, upper)
        return res

    def _get_raw_brace(self) -> str:
        self._eat()
        res = ""
        while self._peek() and self._peek() != "}":
            res += self._eat()
        self._eat()
        return res

    def _env(self) -> dict:
        name = self._get_raw_brace()
        rows: list[list[dict]] = []
        curr_row: list[dict] = []
        while self._peek() and self._peek() != "\\end":
            if self._peek() == "&":
                curr_row.append(text(""))
                self._eat()
                continue
            if self._peek() == "\\\\":
                if curr_row:
                    curr_row.append(text(""))
                    rows.append(curr_row)
                    curr_row = []
                self._eat()
                continue
            curr_row.append(self._expr(["&", "\\\\", "\\end"]))
            nxt = self._peek()
            if nxt == "&":
                self._eat()
            elif nxt == "\\\\":
                self._eat()
                rows.append(curr_row)
                curr_row = []
            elif nxt == "\\end":
                break
            else:
                raise LatexParseError("Expected &, \\\\, or \\end in environment")
        if curr_row:
            rows.append(curr_row)
        if rows and not rows[-1]:
            rows.pop()
        if self._peek() != "\\end":
            raise LatexParseError(f"Unclosed environment: {name}")
        self._eat()
        end_name = self._get_raw_brace()
        if end_name != name:
            raise LatexParseError(f"Mismatched environment: begin {name}, end {end_name}")

        if name == "cases":
            cases = [{"expression": r[0], "condition": r[1] if len(r) > 1 else text("")} for r in rows]
            return {"type": "cases", "cases": cases}
        if name in {"matrix", "array", "aligned", "align"}:
            return matrix(rows)
        if name == "pmatrix":
            return fence("(", ")", matrix(rows))
        if name == "bmatrix":
            return fence("[", "]", matrix(rows))
        if name == "vmatrix":
            return fence("|", "|", matrix(rows))
        if name == "Vmatrix":
            return fence("‖", "‖", matrix(rows))
        raise LatexParseError(f"Unknown environment: {name}")


def parse_latex(src: str) -> dict:
    return Parser(src).parse()
