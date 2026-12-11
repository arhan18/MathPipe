# Task: write `apps/processor/src/mathengine/latex_in.py`

Output exactly one file: `apps/processor/src/mathengine/latex_in.py`. Max about 250 lines. Standard library only.

Purpose: the OCR model (GLM-OCR) returns math as LaTeX. Convert one LaTeX math string (no `$` delimiters) into a MathIR document that the existing Word equation renderer accepts. A wrong equation is worse than none: on anything not covered below, raise `LatexParseError`.

Exact header:
```python
"""LaTeX math -> MathIR (OCR output path). Pure, deterministic, no I/O."""
from __future__ import annotations

from .mathir import (
    fence, fraction, function, matrix, root, row, subscript, superscript, text, wrap,
)


class LatexParseError(ValueError):
    """Input is not LaTeX this parser can convert exactly."""


def parse_latex(src: str) -> dict:
    """Return wrap(root_node). Raise LatexParseError on empty input or any unknown construct."""
```

Existing constructors (already in mathir.py, use them):
- `text(value)` -> {"type":"text","value":value}
- `row(*children)`, `fraction(num, den)`, `superscript(base, script)`, `subscript(base, script)`
- `root(radicand, degree=None)`, `function(name, *arguments)`, `matrix(rows)`, `fence(left, right, child)`, `wrap(root)`
Build these as plain dicts (no constructor exists): `{"type":"limit","base":b,"lower":l,"upper":u}`, `{"type":"cases","cases":[{"expression":e,"condition":c_or_None}]}`, `{"type":"accent","kind":k,"child":c}`, `{"type":"operator","symbol":s,"children":[]}`.

Design: a small tokenizer + recursive-descent parser.
Tokens: `\command` (letters), `\` + single non-letter (`\,` `\;` `\!` `\ ` `\{` `\}` `\|` `\\`), `{`, `}`, `^`, `_`, `&`, whitespace (skip), any other single character.

Grammar:
- expression := sequence of atoms until `}`, `&`, `\\`, `\end`, `\right`, or end. One atom returns node; sequence of more than one -> `row(...)`; exactly one -> that node.
- After each atom, accept any order of `_x` and `^y` (each at most once). `_` only -> subscript; `^` only -> superscript; both -> `superscript(subscript(base, lower), upper)`. EXCEPTION: if base is text in {"∫","∑","∏"} and both bounds exist -> limit node `{"type":"limit","base":base,"lower":l,"upper":u}`; if only one bound on these, use subscript/superscript as normal.
- script argument: `{...}` group, or a single token (one digit, one letter, or one command atom).
- group `{...}` -> its expression; unbalanced -> LatexParseError.

Command table (map to text with the Unicode value):
pi π, alpha α, beta β, gamma γ, delta δ, theta θ, lambda λ, mu μ, sigma σ, phi φ, omega ω, Delta Δ, Sigma Σ, Omega Ω, infty ∞, leq ≤, le ≤, geq ≥, ge ≥, neq ≠, ne ≠, approx ≈, times ×, cdot ⋅, div ÷, pm ±, mp ∓, in ∈, notin ∉, subset ⊂, subseteq ⊆, cup ∪, cap ∩, to →, rightarrow →, Rightarrow ⇒, leftrightarrow ↔, Leftrightarrow ⇔, forall ∀, exists ∃, partial ∂, nabla ∇, angle ∠, circ ∘, degree °, therefore ∴, because ∵, int ∫, sum ∑, prod ∏, ldots …, cdots ⋯, dots …, perp ⊥, parallel ∥, triangle △, lbrace {, rbrace }.
Spacing commands `\,` `\;` `\!` `\quad` `\qquad` `\ ` -> skip (no node). `\{` -> text "{", `\}` -> text "}", `\|` -> text "‖".
Function names -> `function(name, arg)` where arg is the NEXT atom (with its scripts) if one follows, else `text(name)`: sin cos tan cot sec csc cosec log ln exp lim max min det. Special: `\sin^{-1} x` -> `superscript(text("sin"), script)` followed by the argument as next sibling in the row (do not wrap in function when a script follows the name).
`\frac{a}{b}`, `\dfrac`, `\tfrac` -> fraction. `\sqrt{x}` -> root; `\sqrt[n]{x}` -> root with degree.
`\text{...}`, `\mathrm{...}`, `\operatorname{...}` -> text of the raw inner characters (no parsing inside).
`\mathbf{x}`, `\mathit{x}`, `\boldsymbol{x}` -> parse inner, return it.
Accents: `\hat \bar \dot \ddot \tilde \vec \overline \overrightarrow` + group/atom -> accent node; overline -> kind "bar", overrightarrow -> kind "vec".
`\left X ... \right Y` -> fence(left=X, right=Y, child=inner). X/Y are one char among `( ) [ ] | .` or `\{` `\}` `\|` (map `\{`->"{", `\}`->"}", `\|`->"‖", "." -> ""). Missing `\right` -> LatexParseError.
Environments `\begin{NAME} ... \end{NAME}`: cells split by `&`, rows by `\\`; drop a final empty row.
- matrix -> matrix(rows); pmatrix -> fence("(",")",matrix); bmatrix -> fence("[","]",...); vmatrix -> fence("|","|",...); Vmatrix -> fence("‖","‖",...).
- cases -> cases node: each row's first cell is the expression; a second cell (after `&`) is the condition, else condition None. If a row has no `&` but contains `\text{...}`, keep the whole row as expression.
- array, aligned, align -> treat like matrix (no fence).
- Any other NAME, or mismatched `\end{...}` -> LatexParseError.
Plain characters: letters, digits, `+ - = < > ( ) [ ] , . ; : ! ' | / *` -> text(char). Consecutive digits (and a single "." between digits) merge into one text node ("3.14"). Keep "-" as the ASCII character.
Unknown `\command` -> LatexParseError. Stray `}` or `&` at top level -> LatexParseError. Empty or whitespace-only input -> LatexParseError.

Final: `return wrap(node)` where node is the parsed top expression.
