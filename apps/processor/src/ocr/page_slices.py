"""Cut a page into ordered text bands and figure boxes (OCR path). Pure."""
from __future__ import annotations

from dataclasses import dataclass

BBox = tuple[float, float, float, float]  # (x0, top, x1, bottom), points, top-origin


@dataclass(frozen=True)
class Slice:
    kind: str          # "text" or "figure"
    box: BBox          # text: (0, top, page_width, bottom); figure: the figure box


def page_slices(page_width: float, page_height: float, figures: list[BBox],
                *, min_text_height: float = 12.0, pad: float = 2.0) -> list[Slice]:
    """Return slices top to bottom."""
    valid_figures: list[tuple[BBox, float, float, float, float]] = []
    for fig in figures:
        x0, top, x1, bottom = fig
        w = x1 - x0
        h = bottom - top
        if w <= 0.0 or h <= 0.0:
            continue
        cx0 = max(0.0, min(float(page_width), float(x0)))
        ctop = max(0.0, min(float(page_height), float(top)))
        cx1 = max(0.0, min(float(page_width), float(x1)))
        cbot = max(0.0, min(float(page_height), float(bottom)))
        if cx1 <= cx0 or cbot <= ctop:
            continue
        valid_figures.append(((cx0, ctop, cx1, cbot), cx0, ctop, cx1, cbot))

    if not valid_figures:
        return [Slice("text", (0.0, 0.0, float(page_width), float(page_height)))]

    # Sort figures primarily by top, then x0 for grouping / processing
    valid_figures.sort(key=lambda item: (item[2], item[1]))

    # Group figures whose vertical ranges overlap or touch within pad
    groups: list[list[tuple[BBox, float, float, float, float]]] = []
    for fig_item in valid_figures:
        _, x0, top, x1, bottom = fig_item
        placed = False
        for group in groups:
            g_top = min(item[2] for item in group)
            g_bot = max(item[4] for item in group)
            # Check overlap or touch within pad
            if not (bottom < g_top - pad or top > g_bot + pad):
                group.append(fig_item)
                placed = True
                break
        if not placed:
            groups.append([fig_item])

    # Sort groups by their top-most coordinate
    groups.sort(key=lambda g: min(item[2] for item in g))

    slices: list[Slice] = []
    cursor = 0.0

    for group in groups:
        g_top = min(item[2] for item in group)
        g_bot = max(item[4] for item in group)

        text_bottom = g_top - pad
        if text_bottom - cursor >= min_text_height:
            slices.append(Slice("text", (0.0, float(cursor), float(page_width), float(text_bottom))))

        # Sort figures within group by x0, then top
        group.sort(key=lambda item: (item[1], item[2]))
        for fig_item in group:
            slices.append(Slice("figure", fig_item[0]))

        cursor = g_bot + pad

    if float(page_height) - cursor >= min_text_height:
        slices.append(Slice("text", (0.0, float(cursor), float(page_width), float(page_height))))

    return slices
