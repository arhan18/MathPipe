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
# Task: write `apps/processor/src/ocr/md_blocks.py`

Output exactly one file: `apps/processor/src/ocr/md_blocks.py`. Pure functions, standard library only (`re`, `html.parser`). Max about 220 lines.

Purpose: the OCR model returns Markdown with LaTeX math (`$...$` inline, `$$...$$` display) and sometimes HTML or pipe tables. Turn one page's Markdown into a list of blocks for the Word builder.

Exact header and API:
```python
"""OCR Markdown -> ordered blocks with inline math segments. Pure."""
from __future__ import annotations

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


def parse_markdown(md: str) -> list[dict]:
    """Parse one page of OCR Markdown into blocks."""
```

Rules for `split_inline`:
- `$...$` is math (non-greedy, no newline inside). `\$` is a literal dollar sign, not a delimiter. An unclosed `$` stays as text.
- Never emit empty text segments. Strip nothing inside math; keep text spacing as is.
- Strip markdown emphasis markers `**` and `__` from TEXT segments only.

Rules for `parse_markdown` (line based):
1. Normalize `\r\n` to `\n`.
2. A line starting with 1-6 `#` + space -> heading (level = count of #), segments = split_inline(rest).
3. Display math: a line that is exactly `$$...$$`, or a block that starts with a line `$$` and ends with a line `$$` (content joined with spaces), or `\[ ... \]` the same way -> {"kind": "math", "latex": inner.strip()}.
4. HTML table: from a line containing `<table` to the line containing `</table>` -> parse `<tr>`/`<td>`/`<th>` with HTMLParser; each cell text is unescaped and passed to split_inline. colspan/rowspan ignored.
5. Pipe table: 2+ consecutive lines starting with `|`; skip the separator line made only of `|`, `-`, `:` and spaces; cells = split on `|` with outer empty parts removed, each stripped, then split_inline.
6. Every other non-empty line -> its own paragraph (one paragraph per line; do NOT join lines, OCR already puts each option and question on its own line).
7. Empty lines are dropped.
8. Unclosed display `$$` block or unclosed `<table`: treat the collected lines as paragraphs (never lose text).

Example: "1. If $\\sin^{-1} x = y$, then" -> paragraph segments [text "1. If ", math "\\sin^{-1} x = y", text ", then"].
