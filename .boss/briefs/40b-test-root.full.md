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
# Task: fix one bug in `apps/processor/tests/test_latex_in.py`
Output the full file `apps/processor/tests/test_latex_in.py`. Change ONLY the `kinds` helper: add "root" to the tuple of keys it walks (put it first), because parse_latex returns {"schemaVersion": "1.0", "root": node} and the helper never entered "root". Everything else stays byte-identical.
Current file:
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
