import type * as React from "react";
import { cn } from "@/lib/utils";

const QUADRATIC =
  '<math display="block"><mi>x</mi><mo>=</mo><mfrac><mrow><mo>−</mo><mi>b</mi><mo>±</mo><msqrt><msup><mi>b</mi><mn>2</mn></msup><mo>−</mo><mn>4</mn><mi>a</mi><mi>c</mi></msqrt></mrow><mrow><mn>2</mn><mi>a</mi></mrow></mfrac></math>';
const MATRIX =
  '<math display="block"><mrow><mo>[</mo><mtable><mtr><mtd><mn>1</mn></mtd><mtd><mn>0</mn></mtd></mtr><mtr><mtd><mn>0</mn></mtd><mtd><mn>1</mn></mtd></mtr></mtable><mo>]</mo></mrow></math>';

const QUADRATIC_TEXT =
  "x equals minus b plus or minus the square root of b squared minus 4 a c, all over 2 a";
const MATRIX_TEXT = "a 2 by 2 identity matrix: 1, 0; 0, 1";

const HANDLES = [
  "-left-1 -top-1",
  "left-1/2 -top-1 -translate-x-1/2",
  "-right-1 -top-1",
  "-left-1 -bottom-1",
  "left-1/2 -bottom-1 -translate-x-1/2",
  "-right-1 -bottom-1",
] as const;

export function QuadraticFormula({ className }: { className?: string }): React.JSX.Element {
  return (
    <span className={cn("block font-[family-name:var(--font-math)] text-[1.5rem] text-ink", className)}>
      <span aria-hidden="true" dangerouslySetInnerHTML={{ __html: QUADRATIC }} />
      <span className="sr-only">{QUADRATIC_TEXT}</span>
    </span>
  );
}

export function Matrix2({ className }: { className?: string }): React.JSX.Element {
  return (
    <span className={cn("block font-[family-name:var(--font-math)] text-[1.25rem] text-ink", className)}>
      <span aria-hidden="true" dangerouslySetInnerHTML={{ __html: MATRIX }} />
      <span className="sr-only">{MATRIX_TEXT}</span>
    </span>
  );
}

export function SampleTable({ className }: { className?: string }): React.JSX.Element {
  const cell = "border border-ink-3 px-3 py-1 text-left";
  return (
    <table className={cn("border-collapse text-sm text-ink font-[family-name:var(--font-math)]", className)}>
      <caption className="sr-only">Sample table</caption>
      <thead>
        <tr>
          <th className={cn(cell, "font-semibold")}>Item</th>
          <th className={cn(cell, "font-semibold")}>Value</th>
        </tr>
      </thead>
      <tbody>
        <tr>
          <td className={cell}>A</td>
          <td className={cell}>10</td>
        </tr>
        <tr>
          <td className={cell}>B</td>
          <td className={cell}>20</td>
        </tr>
      </tbody>
    </table>
  );
}

export function BeforeAfter(): React.JSX.Element {
  return (
    <>
      <div className="grid gap-6 p-6 lg:grid-cols-[1fr_auto_1fr] lg:items-center lg:gap-4 lg:p-10">
        <div className="rounded-[10px] border border-line bg-card p-5">
          <p className="mb-3 font-mono text-xs text-ink-3">PDF</p>
          <QuadraticFormula />
          <div className="mt-4 flex flex-wrap items-center gap-6">
            <Matrix2 />
            <SampleTable />
          </div>
        </div>
        <span className="self-center justify-self-center rounded-full bg-badge-bg px-3 py-1 font-mono text-xs font-semibold text-forest border border-line">
          OMML
        </span>
        <div className="rounded-[10px] border border-line bg-card p-5">
          <p className="mb-3 font-mono text-xs text-ink-3">Word</p>
          <div className="relative inline-block rounded-[2px] px-2 py-1 outline outline-1 outline-forest border border-forest">
            <QuadraticFormula />
            {HANDLES.map((pos) => (
              <span key={pos} aria-hidden="true" className={cn("absolute h-2 w-2 border border-forest bg-card", pos)} />
            ))}
            <span aria-hidden="true" className="absolute right-3 top-1/2 h-7 w-px -translate-y-1/2 bg-ink motion-safe:animate-pulse" />
          </div>
          <div className="mt-4 flex flex-wrap items-center gap-6">
            <Matrix2 />
            <SampleTable />
          </div>
        </div>
      </div>
      <p className="sr-only">
        Left: a PDF page with the quadratic formula, a 2 by 2 matrix and a table. Right: the same content in Word, where the formula is a live Word equation you can select and edit.
      </p>
    </>
  );
}
