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
# Task: write `apps/processor/src/ocr/figure_finder.py`

Output exactly one file: `apps/processor/src/ocr/figure_finder.py`. Uses `pdfplumber` (installed) and standard library. Max about 200 lines.

Purpose: find figure boxes on each page: embedded raster images AND vector drawings (diagrams, graphs, geometric figures made of lines and curves). The existing code only finds raster images, so vector diagrams are lost.

Exact header and API:
```python
"""Find figure boxes (raster images + vector drawings) per page. Never raises."""
from __future__ import annotations

import pdfplumber

BBox = tuple[float, float, float, float]  # (x0, top, x1, bottom), points, top-origin


def merge_boxes(boxes: list[BBox], gap: float) -> list[BBox]:
    """Union boxes that overlap or are within `gap` points of each other, repeated until stable."""


def find_figures(path: str, *, gap: float = 12.0, min_size: float = 36.0) -> dict[int, list[BBox]]:
    """Return {page_number (1-based): [bbox, ...]} sorted top to bottom, then left to right."""
```

Algorithm per page (pdfplumber page objects):
1. Raster: every item of `page.images` -> (x0, top, x1, bottom). Keep it if width >= 8 and height >= 8.
2. Vector: collect boxes of `page.curves` and `page.lines`, and of `page.rects` that are NOT table-like.
   - Skip a line or rect that is a long thin rule: height <= 2 and width >= 0.6 * page.width, or width <= 2 and height >= 0.6 * page.height (page borders, separators).
   - Skip rects that cover >= 85% of the page area (page frame).
   - Table-like: if the page has >= 6 thin rects/lines that are all axis-aligned (height <= 2 or width <= 2) and NO curves inside their merged box, treat that merged box as a table, not a figure (tables are handled elsewhere).
3. Merge all candidate boxes (raster + vector) with `merge_boxes(boxes, gap)`.
4. After merging, expand each vector-based box to include words that lie fully inside the box grown by 4 points on every side (figure labels like "C1", "A", "x"): use `page.extract_words()`; only expand, do not shrink. Do not do this for boxes that would then exceed 90% of the page width AND 50% of the page height (avoid swallowing text).
5. Drop boxes with width < min_size or height < min_size, unless the box came from a raster image.
6. Clamp to the page and sort.

Every page-level failure is caught (`except Exception`) and that page is skipped; the whole function returns {} on a file-level failure. No printing.
