# Task: write `apps/processor/src/ocr/page_slices.py`

Output exactly one file: `apps/processor/src/ocr/page_slices.py`. Pure function, standard library only.

Purpose: a PDF page is cut into horizontal bands. Text bands go to the OCR model; figure boxes are cropped as images and placed between the text bands, in reading order. This keeps figures in place and stops the OCR model from reading figure labels as text.

Exact header and API:
```python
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
```

Rules:
1. Ignore figures with width <= 0 or height <= 0. Clamp every figure box to the page (0..page_width, 0..page_height).
2. Merge figures whose vertical ranges overlap (or touch within `pad`) into one band group. For each group, the figure slices are the original boxes of that group (sorted by x0, then top), and the group's vertical range is min(top)..max(bottom).
3. Walk the page from top=0 down. Before each group emit a text slice (0, cursor, page_width, group_top - pad) only if its height >= min_text_height. Then emit the group's figure slices. Cursor = group_bottom + pad.
4. After the last group emit the final text slice (0, cursor, page_width, page_height) if its height >= min_text_height.
5. No figures: return [Slice("text", (0.0, 0.0, page_width, page_height))].
6. All numbers returned as float.

Also write nothing else (no main block).
