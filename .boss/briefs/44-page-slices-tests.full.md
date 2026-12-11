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
# Task: write `apps/processor/tests/test_page_slices.py`

Output exactly one file: `apps/processor/tests/test_page_slices.py`. unittest style.

Header (copy exactly):
```python
"""Page slicing tests (OCR path)."""
from __future__ import annotations

import os
import sys
import unittest

sys.path.insert(0, os.path.join(os.path.dirname(__file__), ".."))

from src.ocr.page_slices import Slice, page_slices  # noqa: E402
```

API under test: `page_slices(page_width, page_height, figures, *, min_text_height=12.0, pad=2.0) -> list[Slice]`; `Slice(kind: str, box: (x0, top, x1, bottom))`, frozen dataclass.
Rules: figures merged into vertical groups when their vertical ranges overlap or are within `pad`; text slice before each group spans (0, cursor, page_width, group_top - pad) and is only emitted if height >= min_text_height; then the group's figure boxes sorted by x0; cursor = group_bottom + pad; final text slice to page bottom if tall enough; invalid (zero/negative size) figures ignored; boxes clamped to the page.

Tests (page 600 x 800 unless stated):
1. No figures -> exactly [Slice("text", (0.0, 0.0, 600.0, 800.0))].
2. One figure (100, 300, 400, 500) -> kinds ["text", "figure", "text"]; first text box == (0.0, 0.0, 600.0, 298.0); last text box == (0.0, 502.0, 600.0, 800.0).
3. Figure at the very top (50, 0, 300, 100) -> kinds ["figure", "text"].
4. Two side-by-side figures (50, 200, 250, 400) and (300, 220, 550, 380) -> kinds ["text", "figure", "figure", "text"], figures ordered by x0.
5. Two figures far apart (50, 100, 250, 200) and (50, 500, 250, 600) -> kinds ["text", "figure", "text", "figure", "text"].
6. Thin text gap: figures (0, 100, 100, 200) and (0, 205, 100, 300) with pad 2 -> the 205-2-202 = 1pt gap is below min_text_height, so no text slice between them -> kinds ["text", "figure", "figure", "text"].
7. Invalid figure (10, 10, 10, 50) is ignored -> same as no figures.
8. Figure extending past the page (500, 700, 700, 900) is clamped to (500.0, 700.0, 600.0, 800.0) and no trailing text slice.
9. All returned box values are floats.
