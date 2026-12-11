
# Task: write apps/web/components/site/MathSpecimen.tsx
Output exactly one file: `apps/web/components/site/MathSpecimen.tsx`. Server component (no "use client").

Tokens (Tailwind theme names): paper, paper-2, card, ink, ink-2, ink-3, line, forest, lime, pen. Fonts: font-sans, font-mono, font-display. Math font class: `font-[family-name:var(--font-math)]`.
Imports exactly:
```ts
import type * as React from "react";
import { cn } from "@/lib/utils";
```

MathML is rendered from these exact constant strings via `dangerouslySetInnerHTML` (they are static, trusted, compile-time constants — never user input). Copy them verbatim:
```ts
const QUADRATIC =
  '<math display="block"><mi>x</mi><mo>=</mo><mfrac><mrow><mo>−</mo><mi>b</mi><mo>±</mo><msqrt><msup><mi>b</mi><mn>2</mn></msup><mo>−</mo><mn>4</mn><mi>a</mi><mi>c</mi></msqrt></mrow><mrow><mn>2</mn><mi>a</mi></mrow></mfrac></math>';
const MATRIX =
  '<math display="block"><mrow><mo>[</mo><mtable><mtr><mtd><mn>1</mn></mtd><mtd><mn>0</mn></mtd></mtr><mtr><mtd><mn>0</mn></mtd><mtd><mn>1</mn></mtd></mtr></mtable><mo>]</mo></mrow></math>';
```
Spoken equivalents (verbatim):
- QUADRATIC_TEXT = "x equals minus b plus or minus the square root of b squared minus 4 a c, all over 2 a"
- MATRIX_TEXT = "a 2 by 2 identity matrix: 1, 0; 0, 1"

Exports (exact signatures):
```ts
export function QuadraticFormula({ className }: { className?: string }): React.JSX.Element
export function Matrix2({ className }: { className?: string }): React.JSX.Element
export function SampleTable({ className }: { className?: string }): React.JSX.Element
export function BeforeAfter(): React.JSX.Element
```
- QuadraticFormula: `<span className={cn("block font-[family-name:var(--font-math)] text-[1.5rem] text-ink", className)}>` containing a span aria-hidden="true" with dangerouslySetInnerHTML={{ __html: QUADRATIC }} and a `<span className="sr-only">` with QUADRATIC_TEXT.
- Matrix2: same pattern with MATRIX / MATRIX_TEXT, text-[1.25rem].
- SampleTable: `<table>` with className cn("border-collapse text-sm text-ink font-[family-name:var(--font-math)]", className); caption sr-only "Sample table"; thead row th "Item" | th "Value"; tbody rows A | 10, B | 20. Cells: border border-ink-3 px-3 py-1 text-left; th font-semibold.
- BeforeAfter: the signature before/after specimen.
  Root div: grid gap-6 p-6 lg:grid-cols-[1fr_auto_1fr] lg:items-center lg:gap-4 lg:p-10.
  Left column (div rounded-[10px] bg-card p-5): a label p (font-mono text-xs text-ink-3 mb-3) "PDF", then QuadraticFormula, then a div (mt-4 flex flex-wrap items-center gap-6) with Matrix2 and SampleTable.
  Middle: span with text "OMML": self-center justify-self-center rounded-full bg-lime px-3 py-1 font-mono text-xs font-semibold text-ink.
  Right column (div rounded-[10px] bg-card p-5): label p "Word" (same style). Then the editable formula: a div `relative inline-block rounded-[2px] outline outline-1 outline-pen px-2 py-1` containing QuadraticFormula and six aria-hidden handle spans (absolute h-2 w-2 border border-pen bg-card) at: -left-1 -top-1; left-1/2 -top-1 -translate-x-1/2; -right-1 -top-1; -left-1 -bottom-1; left-1/2 -bottom-1 -translate-x-1/2; -right-1 -bottom-1. Plus a blinking caret: span aria-hidden absolute right-3 top-1/2 h-7 w-px -translate-y-1/2 bg-ink motion-safe:animate-pulse. Then the same mt-4 row with Matrix2 and SampleTable.
  After the grid add `<p className="sr-only">Left: a PDF page with the quadratic formula, a 2 by 2 matrix and a table. Right: the same content in Word, where the formula is a live Word equation you can select and edit.</p>`.
Keep under 110 lines.
