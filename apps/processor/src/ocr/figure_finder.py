"""Find figure boxes (raster images + vector drawings) per page. Never raises."""
from __future__ import annotations

from typing import Any

import pdfplumber

BBox = tuple[float, float, float, float]  # (x0, top, x1, bottom), points, top-origin


def _bbox_from_obj(obj: dict[str, Any]) -> BBox:
    x0 = float(obj["x0"])
    top = float(obj["top"])
    x1 = float(obj["x1"])
    bottom = float(obj["bottom"])
    return (min(x0, x1), min(top, bottom), max(x0, x1), max(top, bottom))


def _boxes_close(a: BBox, b: BBox, gap: float) -> bool:
    return (
        a[0] <= b[2] + gap
        and b[0] <= a[2] + gap
        and a[1] <= b[3] + gap
        and b[1] <= a[3] + gap
    )


def _union_box(a: BBox, b: BBox) -> BBox:
    return (min(a[0], b[0]), min(a[1], b[1]), max(a[2], b[2]), max(a[3], b[3]))


def _is_long_thin_rule(box: BBox, pw: float, ph: float) -> bool:
    w = box[2] - box[0]
    h = box[3] - box[1]
    return (h <= 2.0 and w >= 0.6 * pw) or (w <= 2.0 and h >= 0.6 * ph)


def _is_thin_axis_aligned(box: BBox) -> bool:
    return (box[2] - box[0]) <= 2.0 or (box[3] - box[1]) <= 2.0


def _table_boxes(
    thin_boxes: list[BBox], curve_boxes: list[BBox], gap: float
) -> list[BBox]:
    if len(thin_boxes) < 6:
        return []
    tables: list[BBox] = []
    for cluster in merge_boxes(thin_boxes, gap):
        count = sum(1 for tb in thin_boxes if _boxes_close(tb, cluster, 0.0))
        has_curve = any(_boxes_close(cb, cluster, 0.0) for cb in curve_boxes)
        if count >= 6 and not has_curve:
            tables.append(cluster)
    return tables


def _expand_with_words(
    box: BBox, word_boxes: list[BBox], pw: float, ph: float
) -> BBox:
    grown = (box[0] - 4.0, box[1] - 4.0, box[2] + 4.0, box[3] + 4.0)
    expanded = box
    for wb in word_boxes:
        if (
            wb[0] >= grown[0]
            and wb[1] >= grown[1]
            and wb[2] <= grown[2]
            and wb[3] <= grown[3]
        ):
            expanded = _union_box(expanded, wb)
    if (expanded[2] - expanded[0]) > 0.9 * pw and (expanded[3] - expanded[1]) > 0.5 * ph:
        return box
    return expanded


def _clamp_box(box: BBox, pw: float, ph: float) -> BBox | None:
    x0 = max(0.0, min(pw, box[0]))
    top = max(0.0, min(ph, box[1]))
    x1 = max(0.0, min(pw, box[2]))
    bottom = max(0.0, min(ph, box[3]))
    if x1 <= x0 or bottom <= top:
        return None
    return (x0, top, x1, bottom)


def merge_boxes(boxes: list[BBox], gap: float) -> list[BBox]:
    """Union boxes that overlap or are within `gap` points of each other, repeated until stable."""
    if not boxes:
        return []
    current = list(boxes)
    changed = True
    while changed:
        changed = False
        next_boxes: list[BBox] = []
        for box in current:
            merged = False
            for idx, existing in enumerate(next_boxes):
                if _boxes_close(existing, box, gap):
                    next_boxes[idx] = _union_box(existing, box)
                    merged = True
                    changed = True
                    break
            if not merged:
                next_boxes.append(box)
        current = next_boxes
    return current


def _process_page(page: Any, gap: float, min_size: float) -> list[BBox]:
    pw = float(page.width)
    ph = float(page.height)
    page_area = pw * ph

    raster_boxes: list[BBox] = []
    for img in page.images or ():
        box = _bbox_from_obj(img)
        if (box[2] - box[0]) >= 8.0 and (box[3] - box[1]) >= 8.0:
            raster_boxes.append(box)

    curve_boxes = [_bbox_from_obj(c) for c in (page.curves or ())]

    line_rect_boxes: list[BBox] = []
    for line in page.lines or ():
        box = _bbox_from_obj(line)
        if not _is_long_thin_rule(box, pw, ph):
            line_rect_boxes.append(box)
    for rect in page.rects or ():
        box = _bbox_from_obj(rect)
        area = (box[2] - box[0]) * (box[3] - box[1])
        if area >= 0.85 * page_area or _is_long_thin_rule(box, pw, ph):
            continue
        line_rect_boxes.append(box)

    thin_boxes = [b for b in line_rect_boxes if _is_thin_axis_aligned(b)]
    tables = _table_boxes(thin_boxes, curve_boxes, gap)
    kept_line_rects = [
        b
        for b in line_rect_boxes
        if not any(_boxes_close(b, tb, 0.0) for tb in tables)
    ]

    vector_boxes = curve_boxes + kept_line_rects
    merged = merge_boxes(raster_boxes + vector_boxes, gap)
    if not merged:
        return []

    word_boxes = [_bbox_from_obj(w) for w in (page.extract_words() or ())]
    results: list[BBox] = []
    for box in merged:
        has_raster = any(_boxes_close(rb, box, 0.0) for rb in raster_boxes)
        has_vector = any(_boxes_close(vb, box, 0.0) for vb in vector_boxes)
        if has_vector:
            box = _expand_with_words(box, word_boxes, pw, ph)
        if not has_raster and (
            (box[2] - box[0]) < min_size or (box[3] - box[1]) < min_size
        ):
            continue
        clamped = _clamp_box(box, pw, ph)
        if clamped is not None:
            results.append(clamped)

    results.sort(key=lambda b: (b[1], b[0], b[3], b[2]))
    return results


def find_figures(
    path: str, *, gap: float = 12.0, min_size: float = 36.0
) -> dict[int, list[BBox]]:
    """Return {page_number (1-based): [bbox, ...]} sorted top to bottom, then left to right."""
    figures: dict[int, list[BBox]] = {}
    try:
        with pdfplumber.open(path) as pdf:
            for page_num, page in enumerate(pdf.pages, start=1):
                try:
                    boxes = _process_page(page, gap, min_size)
                    if boxes:
                        figures[page_num] = boxes
                except Exception:
                    continue
    except Exception:
        return {}
    return figures
