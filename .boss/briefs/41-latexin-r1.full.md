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
# Task: write `apps/processor/src/mathengine/latex_in.py`

Output exactly one file: `apps/processor/src/mathengine/latex_in.py`. Max about 250 lines. Standard library only.

Purpose: the OCR model (GLM-OCR) returns math as LaTeX. Convert one LaTeX math string (no `$` delimiters) into a MathIR document that the existing Word equation renderer accepts. A wrong equation is worse than none: on anything not covered below, raise `LatexParseError`.

Exact header:
```python
"""LaTeX math -> MathIR (OCR output path). Pure, deterministic, no I/O."""
from __future__ import annotations

from .mathir import (
    fence, fraction, function, matrix, root, row, subscript, superscript, text, wrap,
)


class LatexParseError(ValueError):
    """Input is not LaTeX this parser can convert exactly."""


def parse_latex(src: str) -> dict:
    """Return wrap(root_node). Raise LatexParseError on empty input or any unknown construct."""
```

Existing constructors (already in mathir.py, use them):
- `text(value)` -> {"type":"text","value":value}
- `row(*children)`, `fraction(num, den)`, `superscript(base, script)`, `subscript(base, script)`
- `root(radicand, degree=None)`, `function(name, *arguments)`, `matrix(rows)`, `fence(left, right, child)`, `wrap(root)`
Build these as plain dicts (no constructor exists): `{"type":"limit","base":b,"lower":l,"upper":u}`, `{"type":"cases","cases":[{"expression":e,"condition":c_or_None}]}`, `{"type":"accent","kind":k,"child":c}`, `{"type":"operator","symbol":s,"children":[]}`.

Design: a small tokenizer + recursive-descent parser.
Tokens: `\command` (letters), `\` + single non-letter (`\,` `\;` `\!` `\ ` `\{` `\}` `\|` `\\`), `{`, `}`, `^`, `_`, `&`, whitespace (skip), any other single character.

Grammar:
- expression := sequence of atoms until `}`, `&`, `\\`, `\end`, `\right`, or end. One atom returns node; sequence of more than one -> `row(...)`; exactly one -> that node.
- After each atom, accept any order of `_x` and `^y` (each at most once). `_` only -> subscript; `^` only -> superscript; both -> `superscript(subscript(base, lower), upper)`. EXCEPTION: if base is text in {"∫","∑","∏"} and both bounds exist -> limit node `{"type":"limit","base":base,"lower":l,"upper":u}`; if only one bound on these, use subscript/superscript as normal.
- script argument: `{...}` group, or a single token (one digit, one letter, or one command atom).
- group `{...}` -> its expression; unbalanced -> LatexParseError.

Command table (map to text with the Unicode value):
pi π, alpha α, beta β, gamma γ, delta δ, theta θ, lambda λ, mu μ, sigma σ, phi φ, omega ω, Delta Δ, Sigma Σ, Omega Ω, infty ∞, leq ≤, le ≤, geq ≥, ge ≥, neq ≠, ne ≠, approx ≈, times ×, cdot ⋅, div ÷, pm ±, mp ∓, in ∈, notin ∉, subset ⊂, subseteq ⊆, cup ∪, cap ∩, to →, rightarrow →, Rightarrow ⇒, leftrightarrow ↔, Leftrightarrow ⇔, forall ∀, exists ∃, partial ∂, nabla ∇, angle ∠, circ ∘, degree °, therefore ∴, because ∵, int ∫, sum ∑, prod ∏, ldots …, cdots ⋯, dots …, perp ⊥, parallel ∥, triangle △, lbrace {, rbrace }.
Spacing commands `\,` `\;` `\!` `\quad` `\qquad` `\ ` -> skip (no node). `\{` -> text "{", `\}` -> text "}", `\|` -> text "‖".
Function names -> `function(name, arg)` where arg is the NEXT atom (with its scripts) if one follows, else `text(name)`: sin cos tan cot sec csc cosec log ln exp lim max min det. Special: `\sin^{-1} x` -> `superscript(text("sin"), script)` followed by the argument as next sibling in the row (do not wrap in function when a script follows the name).
`\frac{a}{b}`, `\dfrac`, `\tfrac` -> fraction. `\sqrt{x}` -> root; `\sqrt[n]{x}` -> root with degree.
`\text{...}`, `\mathrm{...}`, `\operatorname{...}` -> text of the raw inner characters (no parsing inside).
`\mathbf{x}`, `\mathit{x}`, `\boldsymbol{x}` -> parse inner, return it.
Accents: `\hat \bar \dot \ddot \tilde \vec \overline \overrightarrow` + group/atom -> accent node; overline -> kind "bar", overrightarrow -> kind "vec".
`\left X ... \right Y` -> fence(left=X, right=Y, child=inner). X/Y are one char among `( ) [ ] | .` or `\{` `\}` `\|` (map `\{`->"{", `\}`->"}", `\|`->"‖", "." -> ""). Missing `\right` -> LatexParseError.
Environments `\begin{NAME} ... \end{NAME}`: cells split by `&`, rows by `\\`; drop a final empty row.
- matrix -> matrix(rows); pmatrix -> fence("(",")",matrix); bmatrix -> fence("[","]",...); vmatrix -> fence("|","|",...); Vmatrix -> fence("‖","‖",...).
- cases -> cases node: each row's first cell is the expression; a second cell (after `&`) is the condition, else condition None. If a row has no `&` but contains `\text{...}`, keep the whole row as expression.
- array, aligned, align -> treat like matrix (no fence).
- Any other NAME, or mismatched `\end{...}` -> LatexParseError.
Plain characters: letters, digits, `+ - = < > ( ) [ ] , . ; : ! ' | / *` -> text(char). Consecutive digits (and a single "." between digits) merge into one text node ("3.14"). Keep "-" as the ASCII character.
Unknown `\command` -> LatexParseError. Stray `}` or `&` at top level -> LatexParseError. Empty or whitespace-only input -> LatexParseError.

Final: `return wrap(node)` where node is the parsed top expression.

## Retry 1: the previous output failed 16 of 20 tests
The previous file had only 103 lines and did not implement: command table (\int became '?'), \frac, ^ and _ scripts, \sqrt, accents, environments (& and \\ inside \begin...\end gave 'Stray &'), unknown-command errors, unclosed-brace errors. Write the COMPLETE parser now, about 200-250 lines, every rule in the brief above.

Test file the parser must pass (do not output it):
```python
"""LaTeX -> MathIR tests (OCR output path)."""
from __future__ import annotations

import os
import sys
import unittest

sys.path.insert(0, os.path.join(os.path.dirname(__file__), ".."))

from src.mathengine.latex_in import LatexParseError, parse_latex  # noqa: E402
from src.mathengine.mathir import has_math_kernel, validate_mathir  # noqa: E402
from src.word.omml import render_omath  # noqa: E402


def kinds(node: dict | list | None) -> list[str]:
    """Walk tree depth-first and return every node 'type' in visit order."""
    if node is None:
        return []
    if isinstance(node, list):
        types: list[str] = []
        for item in node:
            types.extend(kinds(item))
        return types
    if not isinstance(node, dict):
        return []

    res: list[str] = []
    t = node.get("type")
    if isinstance(t, str):
        res.append(t)

    # children, numerator, denominator, base, script, radicand, degree, arguments, rows, child, lower, upper, cases[].expression, cases[].condition
    for key in (
        "children",
        "numerator",
        "denominator",
        "base",
        "script",
        "radicand",
        "degree",
        "arguments",
        "rows",
        "child",
        "lower",
        "upper",
    ):
        val = node.get(key)
        if val is not None:
            res.extend(kinds(val))

    cases = node.get("cases")
    if isinstance(cases, list):
        for c in cases:
            if isinstance(c, dict):
                if "expression" in c:
                    res.extend(kinds(c.get("expression")))
                if "condition" in c:
                    res.extend(kinds(c.get("condition")))

    return res


class LatexInTests(unittest.TestCase):
    def _assert_valid_doc(self, doc: dict) -> None:
        self.assertEqual(validate_mathir(doc), [])
        oml = render_omath(doc)
        self.assertIn("<m:oMath", oml)

    def test_01_frac_ineq(self) -> void if False else None:
        doc = parse_latex(r"\frac{-\pi}{2} \leq y \leq \frac{\pi}{2}")
        k_list = kinds(doc)
        self.assertEqual(k_list.count("fraction"), 2)
        doc_str = str(doc)
        self.assertIn("π", doc_str)
        self.assertIn("≤", doc_str)
        self._assert_valid_doc(doc)

    def test_02_sin_inv(self) -> None:
        doc = parse_latex(r"\sin^{-1} x = y")
        k_list = kinds(doc)
        self.assertTrue("function" in k_list or "superscript" in k_list)
        self.assertTrue(has_math_kernel(doc["root"]))
        self._assert_valid_doc(doc)

    def test_03_sin_nested(self) -> None:
        doc = parse_latex(r"\sin\left(\frac{\pi}{3} - \sin^{-1}\left(\frac{1}{2}\right)\right)")
        k_list = kinds(doc)
        self.assertGreaterEqual(k_list.count("fence"), 2)
        self.assertEqual(k_list.count("fraction"), 2)
        self._assert_valid_doc(doc)

    def test_04_superscripts(self) -> None:
        doc = parse_latex(r"x^2 e^{-x}")
        k_list = kinds(doc)
        self.assertEqual(k_list.count("superscript"), 2)
        self._assert_valid_doc(doc)

    def test_05_derivative_log(self) -> None:
        doc = parse_latex(r"\frac{d}{dx}(\log \tan x)")
        k_list = kinds(doc)
        self.assertEqual(k_list.count("fraction"), 1)
        doc_str = str(doc)
        self.assertIn("log", doc_str)
        self.assertIn("tan", doc_str)
        self._assert_valid_doc(doc)

    def test_06_cases(self) -> None:
        doc = parse_latex(r"f(x) = \begin{cases} 1 + x, \text{ when } x \leq 2 \\ 5 - x, \text{ when } x \leq 3 \end{cases}")
        k_list = kinds(doc)
        self.assertEqual(k_list.count("cases"), 1)
        self._assert_valid_doc(doc)

    def test_07_bmatrix(self) -> None:
        doc = parse_latex(r"\begin{bmatrix} 1 & 2 \\ 3 & 4 \end{bmatrix}")
        k_list = kinds(doc)
        self.assertEqual(k_list.count("matrix"), 1)
        self.assertEqual(k_list.count("fence"), 1)
        self._assert_valid_doc(doc)

    def test_08_vmatrix(self) -> None:
        doc = parse_latex(r"\begin{vmatrix} a & b \\ c & d \end{vmatrix}")
        k_list = kinds(doc)
        self.assertEqual(k_list.count("matrix"), 1)
        self.assertEqual(k_list.count("fence"), 1)
        self._assert_valid_doc(doc)

    def test_09_integral_sec(self) -> None:
        doc = parse_latex(r"\int x \sec^2 x \, dx")
        doc_str = str(doc)
        self.assertIn("∫", doc_str)
        self._assert_valid_doc(doc)

    def test_10_definite_integral(self) -> None:
        doc = parse_latex(r"\int_{0}^{1} x^2 \, dx")
        k_list = kinds(doc)
        self.assertEqual(k_list.count("limit"), 1)
        self._assert_valid_doc(doc)

    def test_11_sum(self) -> None:
        doc = parse_latex(r"\sum_{i=1}^{n} i")
        k_list = kinds(doc)
        self.assertEqual(k_list.count("limit"), 1)
        self._assert_valid_doc(doc)

    def test_12_sqrt(self) -> None:
        doc1 = parse_latex(r"\sqrt{x^2 + 1}")
        k_list1 = kinds(doc1)
        self.assertEqual(k_list1.count("root"), 1)
        self._assert_valid_doc(doc1)

        doc2 = parse_latex(r"\sqrt[3]{x}")
        k_list2 = kinds(doc2)
        self.assertEqual(k_list2.count("root"), 1)
        self._assert_valid_doc(doc2)

    def test_13_subscript(self) -> None:
        doc = parse_latex(r"C_1")
        k_list = kinds(doc)
        self.assertEqual(k_list.count("subscript"), 1)
        self._assert_valid_doc(doc)

    def test_14_abs_bars(self) -> None:
        doc = parse_latex(r"|kA| = k^3|A|")
        self._assert_valid_doc(doc)

    def test_15_accents(self) -> None:
        doc = parse_latex(r"\vec{a} \cdot \hat{b}")
        k_list = kinds(doc)
        self.assertEqual(k_list.count("accent"), 2)
        doc_str = str(doc)
        self.assertIn("⋅", doc_str)
        self._assert_valid_doc(doc)

    def test_16_relations_symbols(self) -> None:
        for expr in [r"x \in R", r"a \neq b", r"x \to \infty", r"\alpha + \beta"]:
            doc = parse_latex(expr)
            self._assert_valid_doc(doc)

    def test_17_unclosed_brace(self) -> None:
        with self.assertRaises(LatexParseError):
            parse_latex(r"\frac{1}{")

    def test_18_unknown_command(self) -> None:
        with self.assertRaises(LatexParseError):
            parse_latex(r"\unknowncommand{x}")

    def test_19_unclosed_matrix(self) -> None:
        with self.assertRaises(LatexParseError):
            parse_latex(r"\begin{bmatrix} 1 & 2")

    def test_20_empty_string(self) -> None:
        with self.assertRaises(LatexParseError):
            parse_latex("")
```
