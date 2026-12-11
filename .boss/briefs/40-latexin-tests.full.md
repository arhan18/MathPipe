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
# Task: write `apps/processor/tests/test_latex_in.py`

Output exactly one file: `apps/processor/tests/test_latex_in.py`. unittest style (no pytest features).

The module under test (written separately, do not write it) is `src/mathengine/latex_in.py`:

```python
class LatexParseError(ValueError): ...
def parse_latex(src: str) -> dict:
    """LaTeX math (no $ delimiters) -> MathIR document {"schemaVersion": "1.0", "root": node}.
    Raises LatexParseError on anything it cannot parse exactly."""
```

MathIR node shapes (dicts):
- `{"type": "text", "value": str}`
- `{"type": "row", "children": [node, ...]}`
- `{"type": "operator", "symbol": str, "children": []}`
- `{"type": "fraction", "numerator": node, "denominator": node}`
- `{"type": "superscript", "base": node, "script": node}`
- `{"type": "subscript", "base": node, "script": node}`
- `{"type": "subsup", ...}` does NOT exist: `x_a^b` is `superscript(base=subscript(x, a), script=b)`.
- `{"type": "root", "radicand": node}` and with `"degree": node` for `\sqrt[n]{x}`
- `{"type": "function", "name": str, "arguments": [node]}`
- `{"type": "matrix", "rows": [[node, ...], ...]}`
- `{"type": "fence", "left": str, "right": str, "child": node}`
- `{"type": "limit", "base": node, "lower": node, "upper": node}` (n-ary with both bounds)
- `{"type": "cases", "cases": [{"expression": node, "condition": node | None}, ...]}`
- `{"type": "accent", "kind": str, "child": node}`, kind in hat, bar, dot, ddot, tilde, vec

File header (copy exactly):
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
```

Write a helper `def kinds(node) -> list[str]` that walks the tree depth-first (look into keys children, numerator, denominator, base, script, radicand, degree, arguments, rows, child, lower, upper, cases[].expression, cases[].condition) and returns every node "type" in visit order.

One test class `LatexInTests(unittest.TestCase)` with these tests. For EVERY valid input also assert `validate_mathir(doc) == []` and that `render_omath(doc)` returns a string containing `<m:oMath` without raising.

Inputs taken verbatim from real OCR output:
1. `\frac{-\pi}{2} \leq y \leq \frac{\pi}{2}` -> `kinds` contains "fraction" twice; text values include "π" and "≤" (commands map to Unicode).
2. `\sin^{-1} x = y` -> contains a "function" node named "sin" OR a "superscript" whose base is text "sin"; script text is "-1" (or row of "-" and "1"); `has_math_kernel(doc["root"])` is True.
3. `\sin\left(\frac{\pi}{3} - \sin^{-1}\left(\frac{1}{2}\right)\right)` -> contains "fence" at least twice and "fraction" twice.
4. `x^2 e^{-x}` -> two "superscript" nodes.
5. `\frac{d}{dx}(\log \tan x)` -> one "fraction"; text "log" and "tan" present.
6. `f(x) = \begin{cases} 1 + x, \text{ when } x \leq 2 \\ 5 - x, \text{ when } x \leq 3 \end{cases}` -> one "cases" node with 2 cases.
7. `\begin{bmatrix} 1 & 2 \\ 3 & 4 \end{bmatrix}` -> one "matrix" with 2 rows of 2, inside a "fence" with left "[" right "]".
8. `\begin{vmatrix} a & b \\ c & d \end{vmatrix}` -> matrix inside fence left "|" right "|".
9. `\int x \sec^2 x \, dx` -> text "∫" present; `\,` produces no node or an empty-safe text.
10. `\int_{0}^{1} x^2 \, dx` -> one "limit" node with base text "∫".
11. `\sum_{i=1}^{n} i` -> "limit" with base "∑".
12. `\sqrt{x^2 + 1}` -> "root" without degree; `\sqrt[3]{x}` -> "root" with "degree".
13. `C_1` -> "subscript".
14. `|kA| = k^3|A|` -> parses (absolute bars may be plain text "|" or fence).
15. `\vec{a} \cdot \hat{b}` -> two "accent" nodes, kinds "vec" and "hat"; "⋅" text present.
16. `x \in R`, `a \neq b`, `x \to \infty`, `\alpha + \beta` -> each parses; Unicode ∈ ≠ → ∞ α β present.

Failure rule tests (assertRaises LatexParseError):
17. `\frac{1}{` (unclosed brace)
18. `\unknowncommand{x}`
19. `\begin{bmatrix} 1 & 2` (no \end)
20. empty string ""
