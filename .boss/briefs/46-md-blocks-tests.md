# Task: write `apps/processor/tests/test_md_blocks.py`

Output exactly one file: `apps/processor/tests/test_md_blocks.py`. unittest style.

Header (copy exactly):
```python
"""OCR Markdown block parser tests."""
from __future__ import annotations

import os
import sys
import unittest

sys.path.insert(0, os.path.join(os.path.dirname(__file__), ".."))

from src.ocr.md_blocks import parse_markdown, split_inline  # noqa: E402
```

API: `split_inline(line) -> list[segment]`, segment = {"kind": "text", "text": str} or {"kind": "math", "latex": str}. `parse_markdown(md) -> list[block]`, block kinds: heading {"level", "segments"}, paragraph {"segments"}, math {"latex"}, table {"rows": rows -> cells -> segments}.

Tests (use these exact strings; they are real OCR output):
1. split_inline("1. If $\\sin^{-1} x = y$, then") == [{"kind":"text","text":"1. If "},{"kind":"math","latex":"\\sin^{-1} x = y"},{"kind":"text","text":", then"}]
2. split_inline("(A) $\\frac{1}{2}$") -> 2 segments, second is math "\\frac{1}{2}".
3. split_inline("Price is \\$5 today") -> one text segment containing "$5" (escaped dollar is literal; the backslash may be removed or kept, assert only that "$5" is in the text and there is no math segment).
4. split_inline("cost $5 and more") (unclosed $) -> no math segment, full text kept.
5. split_inline("**Part A**") -> [{"kind":"text","text":"Part A"}].
6. parse_markdown("# Section A\n\nText line") -> [heading level 1, paragraph].
7. parse_markdown("line one\nline two") -> two paragraphs (lines are not joined).
8. parse_markdown("$$\nx^2 + 1\n$$") -> [{"kind":"math","latex":"x^2 + 1"}]; parse_markdown("$$a=b$$") -> one math block "a=b"; parse_markdown("\\[\nE = mc^2\n\\]") -> one math block "E = mc^2".
9. HTML table "<table><tr><th>x</th><th>$x^2$</th></tr><tr><td>1</td><td>1</td></tr></table>" -> one table with 2 rows of 2 cells; cell [0][1] has a math segment "x^2".
10. Pipe table "| a | b |\n|---|---|\n| 1 | $y$ |" -> one table, 2 rows (separator skipped), cell [1][1] math "y".
11. Unclosed "$$\nx = 1" -> no math block; text "x = 1" still present in a paragraph.
12. Empty string -> [].
13. "\r\n" input "a\r\nb" -> two paragraphs.
