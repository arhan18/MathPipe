# Task: write `apps/processor/src/word/md_docx.py`

Output exactly one file: `apps/processor/src/word/md_docx.py`. Max about 220 lines. Uses python-docx (installed) and existing project modules.

Purpose: build the final Word file from OCR pages. Each page is a list of items in reading order: blocks from the Markdown parser and figure images. All math becomes native editable Word equations (OMML). A wrong equation is worse than plain text: if LaTeX cannot be parsed or rendered, write the LaTeX source as plain text and count it as a fallback.

Exact imports and API:
```python
"""OCR pages -> DOCX with native Word equations and figure images."""
from __future__ import annotations

import io

from docx import Document
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.oxml import parse_xml
from docx.shared import Pt, Inches

from ..mathengine.latex_in import LatexParseError, parse_latex
from ..mathengine.mathir import validate_mathir
from .builder import _append_omath
from .omml import UnsupportedConstruct

# Page item shapes (plain dicts), in reading order:
#   any block from src/ocr/md_blocks.py:
#     {"kind": "heading", "level": int, "segments": [seg]}
#     {"kind": "paragraph", "segments": [seg]}
#     {"kind": "math", "latex": str}
#     {"kind": "table", "rows": [[[seg]]]}
#   a figure: {"kind": "figure", "png": bytes, "width_pt": float}
# seg: {"kind": "text", "text": str} | {"kind": "math", "latex": str}


def build_docx_from_pages(pages: list[list[dict]], *, page_width_pt: float = 595.0) -> tuple[bytes, dict]:
    """Return (docx_bytes, report). report keys: equations, equation_fallbacks, figures, tables, paragraphs, pages."""
```

Existing helper you must use for equations: `_append_omath(paragraph, mathir_doc)` appends one native `<m:oMath>` to a python-docx paragraph; it raises `UnsupportedConstruct` when the renderer cannot draw a node.

Internal function `_add_math(paragraph, latex, report) -> None`:
- try `doc = parse_latex(latex)`; if `validate_mathir(doc)` returns a non-empty list -> fallback; else `_append_omath(paragraph, doc)` and `report["equations"] += 1`.
- on LatexParseError, UnsupportedConstruct, or ValueError -> `paragraph.add_run(latex)` and `report["equation_fallbacks"] += 1`.

Internal function `_add_segments(paragraph, segments, report)`: text seg -> `paragraph.add_run(text)`; math seg -> `_add_math`. Order is kept, so inline math sits inside the sentence.

Building:
- `doc = Document()`. Default style font: Calibri 11 pt (`doc.styles["Normal"].font.name = "Calibri"`, `.size = Pt(11)`).
- Page margins 0.8 inch on all sides for every section.
- heading -> `doc.add_heading("", level=min(max(level,1),3))` then `_add_segments` into it.
- paragraph -> `doc.add_paragraph()` + `_add_segments`; set `paragraph_format.space_after = Pt(4)`. `report["paragraphs"] += 1`.
- math -> new paragraph, centered (`WD_ALIGN_PARAGRAPH.CENTER`), `_add_math`.
- table -> `doc.add_table(rows=len(rows), cols=max cells per row)`, style "Table Grid"; for each cell, clear its first paragraph text and `_add_segments` into `cell.paragraphs[0]`; short rows leave remaining cells empty. Skip tables with 0 rows. `report["tables"] += 1`.
- figure -> new centered paragraph, `run.add_picture(io.BytesIO(png), width=Pt(min(width_pt, usable_width_pt)))` where usable_width_pt = page_width_pt - 2*0.8*72. On any exception skip the figure. `report["figures"] += 1` only on success.
- Between pages (not after the last) add a page break: `doc.add_page_break()`.
- `report["pages"] = len(pages)`.
- Save to `io.BytesIO()` and return `(buf.getvalue(), report)`.
