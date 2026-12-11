"""OCR Markdown -> ordered blocks with inline math segments. Pure."""
from __future__ import annotations

import html
import re
from html.parser import HTMLParser

# Block shapes (plain dicts):
#   {"kind": "heading", "level": int 1-6, "segments": [Segment]}
#   {"kind": "paragraph", "segments": [Segment]}
#   {"kind": "math", "latex": str}                      # display math, own line
#   {"kind": "table", "rows": [[[Segment], ...], ...]}  # rows -> cells -> segments
# Segment shapes:
#   {"kind": "text", "text": str}
#   {"kind": "math", "latex": str}


def split_inline(line: str) -> list[dict]:
    """Split text on $...$ into text/math segments, in order."""
    segments: list[dict] = []
    pattern = re.compile(r"(?<!\\)\$([^\$\n]+?)(?<!\\)\$")
    pos = 0

    for match in pattern.finditer(line):
        start, end = match.span()
        if start > pos:
            text = line[pos:start]
            text = text.replace(r"\$", "$")
            text = text.replace("**", "").replace("__", "")
            if text:
                segments.append({"kind": "text", "text": text})

        latex = match.group(1)
        segments.append({"kind": "math", "latex": latex})
        pos = end

    if pos < len(line):
        text = line[pos:]
        text = text.replace(r"\$", "$")
        text = text.replace("**", "").replace("__", "")
        if text:
            segments.append({"kind": "text", "text": text})

    return segments


class _TableHTMLParser(HTMLParser):
    def __init__(self) -> None:
        super().__init__()
        self.rows: list[list[str]] = []
        self._current_row: list[str] | None = None
        self._current_cell: list[str] | None = None

    def handle_starttag(self, tag: str, attrs: list[tuple[str, str | None]]) -> None:
        tag = tag.lower()
        if tag == "tr":
            self._current_row = []
        elif tag in ("td", "th"):
            self._current_cell = []

    def handle_endtag(self, tag: str) -> None:
        tag = tag.lower()
        if tag in ("td", "th") and self._current_cell is not None:
            cell_text = "".join(self._current_cell).strip()
            if self._current_row is not None:
                self._current_row.append(html.unescape(cell_text))
            self._current_cell = None
        elif tag == "tr" and self._current_row is not None:
            self.rows.append(self._current_row)
            self._current_row = None

    def handle_data(self, data: str) -> None:
        if self._current_cell is not None:
            self._current_cell.append(data)


def parse_markdown(md: str) -> list[dict]:
    """Parse one page of OCR Markdown into blocks."""
    blocks: list[dict] = []
    normalized = md.replace("\r\n", "\n")
    lines = normalized.split("\n")

    i = 0
    n = len(lines)

    while i < n:
        line = lines[i]
        stripped = line.strip()

        if not stripped:
            i += 1
            continue

        # 1. Heading (# to ######)
        m_heading = re.match(r"^(#{1,6})\s+(.*)$", stripped)
        if m_heading:
            level = len(m_heading.group(1))
            heading_text = m_heading.group(2)
            blocks.append({
                "kind": "heading",
                "level": level,
                "segments": split_inline(heading_text),
            })
            i += 1
            continue

        # 2. Single-line Display Math ($$...$$ or \[...\])
        if (stripped.startswith("$$") and stripped.endswith("$$") and len(stripped) >= 4) or (
            stripped.startswith(r"\[") and stripped.endswith(r"\]") and len(stripped) >= 4
        ):
            latex = stripped[2:-2].strip()
            blocks.append({"kind": "math", "latex": latex})
            i += 1
            continue

        # 3. Multiline Display Math ($$ or \[)
        if stripped.startswith("$$") or stripped.startswith(r"\["):
            start_delim = "$$" if stripped.startswith("$$") else r"\["
            delimiter = "$$" if stripped.startswith("$$") else r"\]"

            j = i + 1
            found_closing = False
            while j < n:
                check_line = lines[j].strip()
                if (delimiter == "$$" and check_line.endswith("$$")) or (
                    delimiter == r"\]" and check_line.endswith(r"\]")
                ):
                    found_closing = True
                    break
                j += 1

            if found_closing:
                collected_parts: list[str] = []
                first_part = stripped[len(start_delim) :].strip()
                if first_part:
                    collected_parts.append(first_part)

                for mid_idx in range(i + 1, j):
                    collected_parts.append(lines[mid_idx].strip())

                last_line_str = lines[j].strip()
                end_delim_len = len("$$") if delimiter == "$$" else len(r"\]")
                last_part = last_line_str[:-end_delim_len].strip()
                if last_part:
                    collected_parts.append(last_part)

                latex_content = " ".join(collected_parts).strip()
                blocks.append({"kind": "math", "latex": latex_content})
                i = j + 1
                continue

        # 4. HTML Table (<table to </table>)
        if "<table" in stripped.lower():
            j = i
            found_table_end = False
            while j < n:
                if "</table>" in lines[j].lower():
                    found_table_end = True
                    break
                j += 1

            if found_table_end:
                table_html = "\n".join(lines[i : j + 1])
                parser = _TableHTMLParser()
                parser.feed(table_html)
                rows: list[list[list[dict]]] = []
                for row in parser.rows:
                    row_cells = [split_inline(cell) for cell in row]
                    rows.append(row_cells)
                blocks.append({"kind": "table", "rows": rows})
                i = j + 1
                continue

        # 5. Pipe Table (2+ consecutive lines starting with |)
        if stripped.startswith("|"):
            j = i
            while j < n and lines[j].strip().startswith("|"):
                j += 1

            if j - i >= 2:
                pipe_rows: list[list[list[dict]]] = []
                for line_idx in range(i, j):
                    cur_line = lines[line_idx].strip()
                    if re.match(r"^[|\-:\s]+$", cur_line) and "-" in cur_line:
                        continue
                    parts = cur_line.split("|")
                    if parts and parts[0] == "":
                        parts.pop(0)
                    if parts and parts[-1] == "":
                        parts.pop()
                    row_cells = [split_inline(p.strip()) for p in parts]
                    pipe_rows.append(row_cells)
                blocks.append({"kind": "table", "rows": pipe_rows})
                i = j
                continue

        # 6. Paragraph (fallback for non-empty line)
        blocks.append({"kind": "paragraph", "segments": split_inline(stripped)})
        i += 1

    return blocks
