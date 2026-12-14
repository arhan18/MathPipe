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
from .page_slices import Slice, page_slices

MAX_RENDER_DIM = 2500
MAX_OCR_CALLS_PER_PAGE = 8


def convert_pdf_ocr(
    pdf_path: str,
    backend: OcrBackend,
    *,
    dpi: int = 150,
    first_page: int = 1,
    last_page: int | None = None,
    on_page: Callable[[int, int], None] | None = None,
) -> tuple[bytes, dict]:
    """Return (docx_bytes, report). report = md_docx report + keys:
    backend (str), seconds (float), ocr_calls (int), page_markdown (list[str], one joined string per page)."""
    t0 = time.monotonic()
    pdf = pdfium.PdfDocument(pdf_path)
    pages: list[list[dict]] = []
    page_markdown: list[str] = []
    ocr_calls = 0
    first_width_pt: float | None = None
    scale = dpi / 72.0

    try:
        n = len(pdf)
        last = min(last_page or n, n)
        figures = find_figures(pdf_path)

        for p in range(max(1, first_page), last + 1):
            page = pdf[p - 1]
            try:
                w, h = page.get_size()
                if first_width_pt is None:
                    first_width_pt = float(w)
                effective_scale = min(scale, MAX_RENDER_DIM / max(w, h, 1.0))
                img = page.render(scale=effective_scale).to_pil().convert("RGB")
                img_w, img_h = img.size
                items: list[dict] = []
                md_parts: list[str] = []

                slices = page_slices(w, h, figures.get(p, []))
                if sum(1 for s in slices if s.kind == "text") > MAX_OCR_CALLS_PER_PAGE:
                    slices = [Slice("text", (0.0, 0.0, float(w), float(h)))]

                for sl in slices:
                    x0, top, x1, bottom = sl.box
                    px0 = max(0, min(img_w, int(x0 * effective_scale)))
                    ptop = max(0, min(img_h, int(top * effective_scale)))
                    px1 = max(0, min(img_w, int(x1 * effective_scale)))
                    pbot = max(0, min(img_h, int(bottom * effective_scale)))
                    if px1 - px0 < 4 or pbot - ptop < 4:
                        continue

                    crop = img.crop((px0, ptop, px1, pbot))
                    buf = io.BytesIO()
                    crop.save(buf, format="PNG")
                    png = buf.getvalue()

                    if sl.kind == "text":
                        md = backend.recognize(png, TEXT_PROMPT)
                        ocr_calls += 1
                        md_parts.append(md)
                        items.extend(parse_markdown(md))
                    else:
                        items.append(
                            {"kind": "figure", "png": png, "width_pt": float(x1 - x0)}
                        )

                pages.append(items)
                page_markdown.append("\n\n".join(md_parts))
                if on_page is not None:
                    on_page(p, last)
            finally:
                page.close()
    finally:
        pdf.close()

    docx, report = build_docx_from_pages(pages, page_width_pt=first_width_pt or 595.0)
    elapsed = time.monotonic() - t0
    report["backend"] = backend.name
    report["seconds"] = round(elapsed, 1)
    report["ocr_calls"] = ocr_calls
    report["page_markdown"] = page_markdown
    return docx, report
