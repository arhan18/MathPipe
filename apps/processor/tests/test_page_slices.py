"""Page slicing tests (OCR path)."""
from __future__ import annotations

import os
import sys
import unittest

sys.path.insert(0, os.path.join(os.path.dirname(__file__), ".."))

from src.ocr.page_slices import Slice, page_slices  # noqa: E402


class TestPageSlices(unittest.TestCase):
    """Unit tests for page_slices."""

    def test_no_figures_returns_full_page_text_slice(self) -> None:
        result = page_slices(600, 800, [])
        self.assertEqual(result, [Slice("text", (0.0, 0.0, 600.0, 800.0))])

    def test_single_figure_splits_text_above_and_below(self) -> None:
        result = page_slices(600, 800, [(100, 300, 400, 500)])
        self.assertEqual([s.kind for s in result], ["text", "figure", "text"])
        self.assertEqual(result[0].box, (0.0, 0.0, 600.0, 298.0))
        self.assertEqual(result[1].box, (100.0, 300.0, 400.0, 500.0))
        self.assertEqual(result[2].box, (0.0, 502.0, 600.0, 800.0))

    def test_figure_at_very_top_omits_leading_text(self) -> None:
        result = page_slices(600, 800, [(50, 0, 300, 100)])
        self.assertEqual([s.kind for s in result], ["figure", "text"])
        self.assertEqual(result[0].box, (50.0, 0.0, 300.0, 100.0))
        self.assertEqual(result[1].box, (0.0, 102.0, 600.0, 800.0))

    def test_side_by_side_figures_grouped_and_sorted_by_x0(self) -> None:
        result = page_slices(600, 800, [(300, 220, 550, 380), (50, 200, 250, 400)])
        self.assertEqual([s.kind for s in result], ["text", "figure", "figure", "text"])
        self.assertEqual(result[1].box, (50.0, 200.0, 250.0, 400.0))
        self.assertEqual(result[2].box, (300.0, 220.0, 550.0, 380.0))

    def test_two_figures_far_apart_have_middle_text_slice(self) -> None:
        result = page_slices(600, 800, [(50, 100, 250, 200), (50, 500, 250, 600)])
        self.assertEqual(
            [s.kind for s in result],
            ["text", "figure", "text", "figure", "text"],
        )

    def test_thin_text_gap_below_min_text_height_is_omitted(self) -> None:
        result = page_slices(600, 800, [(0, 100, 100, 200), (0, 205, 100, 300)], pad=2)
        self.assertEqual([s.kind for s in result], ["text", "figure", "figure", "text"])

    def test_invalid_zero_width_figure_is_ignored(self) -> None:
        result = page_slices(600, 800, [(10, 10, 10, 50)])
        self.assertEqual(result, [Slice("text", (0.0, 0.0, 600.0, 800.0))])

    def test_figure_extending_past_page_is_clamped_with_no_trailing_text(self) -> None:
        result = page_slices(600, 800, [(500, 700, 700, 900)])
        self.assertEqual([s.kind for s in result], ["text", "figure"])
        self.assertEqual(result[1].box, (500.0, 700.0, 600.0, 800.0))

    def test_all_returned_box_values_are_floats(self) -> None:
        result = page_slices(600, 800, [(50, 100, 250, 200), (300, 120, 500, 220)])
        for slc in result:
            for coord in slc.box:
                self.assertIs(type(coord), float)


if __name__ == "__main__":
    unittest.main()
