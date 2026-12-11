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
# Task: write `apps/processor/src/ocr/pipeline.py`

Output exactly one file: `apps/processor/src/ocr/pipeline.py`. Max about 160 lines.

Purpose: convert a PDF to DOCX through the OCR path: render each page, find figures, cut the page into text bands and figure boxes, OCR each text band, parse the Markdown, crop each figure, then build the Word file.

Exact imports and API:
```python
"""OCR conversion path: PDF -> page images -> GLM-OCR -> DOCX."""
from __future__ import annotations

import io
import time
from collections.abc import Callable

import pypdfium2 as pdfium

from ..word.md_docx import build_docx_from_pages
from .engine import TEXT_PROMPT, OcrBackend
from .figure_finder import find_figures
from .md_blocks import parse_markdown
from .page_slices import page_slices


def convert_pdf_ocr(
    pdf_path: str,
    backend: OcrBackend,
    *,
    dpi: int = 200,
    first_page: int = 1,
    last_page: int | None = None,
    on_page: Callable[[int, int], None] | None = None,
) -> tuple[bytes, dict]:
    """Return (docx_bytes, report). report = md_docx report + keys:
    backend (str), seconds (float), ocr_calls (int), page_markdown (list[str], one joined string per page)."""
```

Existing APIs:
- `find_figures(path) -> dict[int, list[(x0, top, x1, bottom)]]` page numbers 1-based, points, top-origin.
- `page_slices(page_width, page_height, figures) -> list[Slice]`, `Slice.kind` in {"text","figure"}, `Slice.box = (x0, top, x1, bottom)` in points.
- `parse_markdown(md) -> list[block dict]`.
- `backend.recognize(png_bytes, prompt) -> str`.
- `build_docx_from_pages(pages, page_width_pt=...) -> (bytes, report)`; page items are the blocks from parse_markdown plus figure items `{"kind": "figure", "png": bytes, "width_pt": float}`.

Steps:
1. `pdf = pdfium.PdfDocument(pdf_path)`; n = len(pdf); last = min(last_page or n, n). figures = find_figures(pdf_path).
2. For each page index i (1-based page number p) from first_page to last:
   - `page = pdf[p-1]`; `w, h = page.get_size()` (points). `scale = dpi / 72`.
   - `img = page.render(scale=scale).to_pil().convert("RGB")`.
   - For each slice in `page_slices(w, h, figures.get(p, []))`:
     - crop box in pixels: `(int(x0*scale), int(top*scale), int(x1*scale), int(bottom*scale))`, clamped to the image size; skip if width or height < 4 px.
     - text slice: PNG-encode the crop (`crop.save(buf, format="PNG")`), `md = backend.recognize(png, TEXT_PROMPT)`, ocr_calls += 1, append md to this page's markdown list, extend page items with `parse_markdown(md)`.
     - figure slice: PNG-encode the crop and append `{"kind": "figure", "png": png, "width_pt": x1 - x0}`.
   - page_markdown.append("\n\n".join(markdown parts of this page)).
   - call `on_page(p, last)` if given.
   - close the page (`page.close()`) to free memory.
3. `docx, report = build_docx_from_pages(pages, page_width_pt=w_of_first_page or 595.0)`.
4. Add report keys backend=backend.name, seconds=round(elapsed, 1), ocr_calls, page_markdown. Return.
Close the pdf at the end (`pdf.close()`) in a finally block.
