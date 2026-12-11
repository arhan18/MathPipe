"""OCR Markdown block parser tests."""
from __future__ import annotations

import os
import sys
import unittest

sys.path.insert(0, os.path.join(os.path.dirname(__file__), ".."))

from src.ocr.md_blocks import parse_markdown, split_inline  # noqa: E402


class TestSplitInline(unittest.TestCase):
    """Tests for inline text and math splitting."""

    def test_inline_math_with_surrounding_text(self) -> None:
        result = split_inline("1. If $\\sin^{-1} x = y$, then")
        self.assertEqual(
            result,
            [
                {"kind": "text", "text": "1. If "},
                {"kind": "math", "latex": "\\sin^{-1} x = y"},
                {"kind": "text", "text": ", then"},
            ],
        )

    def test_prefix_and_inline_math(self) -> None:
        result = split_inline("(A) $\\frac{1}{2}$")
        self.assertEqual(len(result), 2)
        self.assertEqual(result[1], {"kind": "math", "latex": "\\frac{1}{2}"})

    def test_escaped_dollar_is_literal(self) -> None:
        result = split_inline("Price is \\$5 today")
        self.assertEqual(len(result), 1)
        self.assertEqual(result[0]["kind"], "text")
        self.assertIn("$5", result[0]["text"])
        self.assertFalse(any(seg["kind"] == "math" for seg in result))

    def test_unclosed_dollar_keeps_full_text(self) -> None:
        result = split_inline("cost $5 and more")
        self.assertFalse(any(seg["kind"] == "math" for seg in result))
        combined = "".join(seg.get("text", "") for seg in result)
        self.assertEqual(combined, "cost $5 and more")

    def test_bold_markers_stripped(self) -> None:
        result = split_inline("**Part A**")
        self.assertEqual(result, [{"kind": "text", "text": "Part A"}])


class TestParseMarkdown(unittest.TestCase):
    """Tests for block-level Markdown parsing."""

    def test_heading_and_paragraph(self) -> None:
        blocks = parse_markdown("# Section A\n\nText line")
        self.assertEqual(len(blocks), 2)
        self.assertEqual(blocks[0]["kind"], "heading")
        self.assertEqual(blocks[0]["level"], 1)
        self.assertEqual(blocks[1]["kind"], "paragraph")

    def test_consecutive_lines_are_separate_paragraphs(self) -> None:
        blocks = parse_markdown("line one\nline two")
        self.assertEqual(len(blocks), 2)
        self.assertEqual(blocks[0]["kind"], "paragraph")
        self.assertEqual(blocks[1]["kind"], "paragraph")

    def test_math_blocks(self) -> None:
        self.assertEqual(
            parse_markdown("$$\nx^2 + 1\n$$"),
            [{"kind": "math", "latex": "x^2 + 1"}],
        )
        single_line = parse_markdown("$$a=b$$")
        self.assertEqual(single_line, [{"kind": "math", "latex": "a=b"}])
        bracket_math = parse_markdown("\\[\nE = mc^2\n\\]")
        self.assertEqual(bracket_math, [{"kind": "math", "latex": "E = mc^2"}])

    def test_html_table_with_math_cell(self) -> None:
        html = "<table><tr><th>x</th><th>$x^2$</th></tr><tr><td>1</td><td>1</td></tr></table>"
        blocks = parse_markdown(html)
        self.assertEqual(len(blocks), 1)
        self.assertEqual(blocks[0]["kind"], "table")
        rows = blocks[0]["rows"]
        self.assertEqual(len(rows), 2)
        self.assertEqual(len(rows[0]), 2)
        self.assertEqual(len(rows[1]), 2)
        self.assertIn({"kind": "math", "latex": "x^2"}, rows[0][1])

    def test_pipe_table_skips_separator(self) -> None:
        md = "| a | b |\n|---|---|\n| 1 | $y$ |"
        blocks = parse_markdown(md)
        self.assertEqual(len(blocks), 1)
        self.assertEqual(blocks[0]["kind"], "table")
        rows = blocks[0]["rows"]
        self.assertEqual(len(rows), 2)
        self.assertIn({"kind": "math", "latex": "y"}, rows[1][1])

    def test_unclosed_math_block_falls_back_to_paragraph(self) -> None:
        blocks = parse_markdown("$$\nx = 1")
        self.assertFalse(any(block["kind"] == "math" for block in blocks))
        self.assertTrue(
            any(
                block["kind"] == "paragraph"
                and any("x = 1" in seg.get("text", "") for seg in block["segments"])
                for block in blocks
            )
        )

    def test_empty_string_returns_empty_list(self) -> None:
        self.assertEqual(parse_markdown(""), [])

    def test_crlf_line_endings_split_paragraphs(self) -> None:
        blocks = parse_markdown("a\r\nb")
        self.assertEqual(len(blocks), 2)
        self.assertEqual(blocks[0]["kind"], "paragraph")
        self.assertEqual(blocks[1]["kind"], "paragraph")


if __name__ == "__main__":
    unittest.main()
