"""OCR pages -> DOCX with native Word equations and figure images."""
from __future__ import annotations

import io
from typing import Any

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


def _add_math(paragraph: Any, latex: str, report: dict[str, int]) -> None:
    """Append native OMML equation to paragraph, falling back to plain LaTeX."""
    try:
        math_doc = parse_latex(latex)
        if validate_mathir(math_doc):
            paragraph.add_run(latex)
            report["equation_fallbacks"] += 1
            return
        _append_omath(paragraph, math_doc)
        report["equations"] += 1
    except (LatexParseError, UnsupportedConstruct, ValueError):
        paragraph.add_run(latex)
        report["equation_fallbacks"] += 1


def _add_segments(paragraph: Any, segments: list[dict[str, Any]], report: dict[str, int]) -> None:
    """Append ordered text and inline math segments to paragraph."""
    for seg in segments:
        kind = seg.get("kind")
        if kind == "text":
            paragraph.add_run(str(seg.get("text", "")))
        elif kind == "math":
            _add_math(paragraph, str(seg.get("latex", "")), report)


def _add_table(doc: Any, rows: list[list[list[dict[str, Any]]]], report: dict[str, int]) -> None:
    """Append a table with Grid style and segmented cell content."""
    if not rows:
        return
    num_cols = max((len(row) for row in rows), default=0)
    if num_cols == 0:
        return
    table = doc.add_table(rows=len(rows), cols=num_cols)
    table.style = "Table Grid"
    for r_idx, row in enumerate(rows):
        for c_idx, cell_segments in enumerate(row):
            cell = table.cell(r_idx, c_idx)
            cell_para = cell.paragraphs[0]
            cell_para.text = ""
            _add_segments(cell_para, cell_segments, report)
    report["tables"] += 1


def _add_figure(
    doc: Any,
    item: dict[str, Any],
    usable_width_pt: float,
    report: dict[str, int],
) -> None:
    """Append a centered figure image scaled to usable width; skip on error."""
    png = item.get("png")
    if not isinstance(png, (bytes, bytearray)) or not png:
        return
    raw_width = item.get("width_pt", usable_width_pt)
    width_pt = float(raw_width) if raw_width is not None else usable_width_pt
    target_width_pt = min(width_pt, usable_width_pt) if width_pt > 0 else usable_width_pt
    fig_para = doc.add_paragraph()
    fig_para.alignment = WD_ALIGN_PARAGRAPH.CENTER
    run = fig_para.add_run()
    try:
        run.add_picture(io.BytesIO(bytes(png)), width=Pt(target_width_pt))
        report["figures"] += 1
    except Exception:
        parent = fig_para._element.getparent()
        if parent is not None:
            parent.remove(fig_para._element)


def build_docx_from_pages(pages: list[list[dict]], *, page_width_pt: float = 595.0) -> tuple[bytes, dict]:
    """Return (docx_bytes, report). report keys: equations, equation_fallbacks, figures, tables, paragraphs, pages."""
    doc = Document()
    normal_style = doc.styles["Normal"]
    normal_style.font.name = "Calibri"
    normal_style.font.size = Pt(11)

    margin = Inches(0.8)
    for section in doc.sections:
        section.top_margin = margin
        section.bottom_margin = margin
        section.left_margin = margin
        section.right_margin = margin

    usable_width_pt = page_width_pt - 2 * 0.8 * 72
    report: dict[str, int] = {
        "equations": 0,
        "equation_fallbacks": 0,
        "figures": 0,
        "tables": 0,
        "paragraphs": 0,
        "pages": len(pages),
    }

    for page_idx, page in enumerate(pages):
        if page_idx > 0:
            doc.add_page_break()
        for item in page:
            kind = item.get("kind")
            if kind == "heading":
                level = min(max(int(item.get("level", 1)), 1), 3)
                heading_para = doc.add_heading("", level=level)
                _add_segments(heading_para, item.get("segments", []), report)
            elif kind == "paragraph":
                para = doc.add_paragraph()
                _add_segments(para, item.get("segments", []), report)
                para.paragraph_format.space_after = Pt(4)
                report["paragraphs"] += 1
            elif kind == "math":
                math_para = doc.add_paragraph()
                math_para.alignment = WD_ALIGN_PARAGRAPH.CENTER
                _add_math(math_para, str(item.get("latex", "")), report)
            elif kind == "table":
                _add_table(doc, item.get("rows", []), report)
            elif kind == "figure":
                _add_figure(doc, item, usable_width_pt, report)

    buf = io.BytesIO()
    doc.save(buf)
    return (buf.getvalue(), report)
