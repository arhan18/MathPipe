
# Task: rewrite apps/web/app/convert/page.tsx (UI only; logic lives in a hook)
Output exactly one file: `apps/web/app/convert/page.tsx`. Starts with "use client". Under 140 lines. No `metadata` export (a sibling layout.tsx owns metadata).
Tokens: paper, paper-2, card, ink, ink-2, ink-3, line, forest, danger. Fonts font-display (h1 font-extrabold), font-sans, font-mono. h1 scale `text-[clamp(2rem,1.5rem+2vw,3rem)] leading-[1.08] tracking-[-0.025em] font-extrabold`.
Imports exactly:
```ts
"use client";
import Link from "next/link";
import { Suspense } from "react";
import { Button } from "@/components/ui/button";
import { UploadCard } from "@/components/site/UploadCard";
import { JobProgress } from "@/components/site/JobProgress";
import { HandNote } from "@/components/site/HandNote";
import { useConvert, type Mode } from "@/hooks/use-convert";
import { cn } from "@/lib/utils";
```
APIs:
- `useConvert()` returns { files: File[]; pick(list: FileList | undefined); clearFiles(); mode: Mode; setMode(m: Mode); pageRange: string; setPageRange(v: string); planId: string; batchEnabled: boolean; batchBusy: boolean; phase: "pick"|"uploading"|"working"|"done"|"failed"; stage: string|null; uploadPct: number|null; error: string|null; start(); retry(); download(): Promise<void>; downloading: boolean }. Mode = "standard" | "verified".
- `UploadCard({ onFiles(files: FileList), selectedNames: string[], multiple: boolean, disabled?: boolean })`
- `JobProgress({ phase: "uploading"|"working"|"done"|"failed", stage, uploadPercent, error, onRetry, onDownload, downloading })`
- `HandNote({ children, className?, rotate?, arrow?: "down"|"down-left"|"down-right"|"none" })`

Structure:
```tsx
export default function ConvertPage() {
  return (<Suspense><ConvertInner /></Suspense>);
}
function ConvertInner() { const c = useConvert(); ... }
```
Layout: div mx-auto max-w-[720px] px-6 py-12 lg:py-16.
- h1 "Convert a PDF to Word" (h1 scale). p (mt-3 text-[1.1875rem] text-ink-2): "Best for math, physics, engineering and STEM PDFs. Free plan: 10 pages a month."
- Relative wrapper div mt-8 with `<HandNote className="absolute -right-4 -top-10 hidden lg:inline-flex" rotate={5} arrow="down-left">drop it here</HandNote>`.
- If c.phase === "pick":
  - `<UploadCard onFiles={c.pick} selectedNames={c.files.map((f) => f.name)} multiple={true} disabled={c.batchBusy} />`
  - If c.files.length > 1: p mt-3 text-sm text-ink-3 = c.batchEnabled ? "Each file becomes its own job. Watch all of them in History." : `Your ${c.planId} plan converts one PDF at a time. Only the first file will be converted.`
  - If c.error: p role="alert" mt-4 rounded-[10px] border border-danger/30 bg-card p-4 text-sm text-danger.
  - If c.files.length > 0: a card div mt-6 rounded-[14px] border border-line bg-card p-6 shadow-card containing:
    - fieldset: legend text-sm font-semibold text-ink "Conversion mode"; div mt-3 grid gap-3 sm:grid-cols-2 with two labels for ["standard","verified"]. "verified" is disabled. Label classes: cn("relative flex min-h-11 flex-col rounded-[10px] border p-4 text-sm focus-within:ring-2 focus-within:ring-forest focus-within:ring-offset-2", disabled ? "cursor-not-allowed border-line opacity-60" : "cursor-pointer", !disabled && (c.mode === m ? "border-forest bg-paper-2" : "border-line hover:border-ink-3")). Input type radio name="mode" value checked={c.mode === m} disabled onChange={() => c.setMode(m)} className="sr-only". Title span font-semibold text-ink: "Standard" / "Verified". Description span text-ink-3: "Fast conversion with native Word equations." / "Coming soon — AI check and repair is not live yet."
    - label mt-5 block: span text-sm font-semibold text-ink "Pages" + span font-normal text-ink-3 " (optional, e.g. 1–10 or 2, 5, 8–12)"; input value={c.pageRange} onChange placeholder="Entire document" inputMode="text" className="mt-2 w-full min-h-11 rounded-[10px] border border-line bg-paper px-4 text-base text-ink outline-none focus:border-forest focus:ring-2 focus:ring-forest/30".
    - div mt-6 flex flex-wrap gap-3: Button size="lg" onClick={c.start} disabled={c.batchBusy} → c.batchBusy ? "Uploading batch…" : c.files.length > 1 && c.batchEnabled ? `Convert ${c.files.length} PDFs` : "Convert to Word"; Button variant="ghost" size="lg" onClick={c.clearFiles} → "Clear".
  - p mt-8 text-sm text-ink-3: "Need more pages? " + Link href="/pricing" className="font-semibold text-forest underline underline-offset-4" "Compare plans".
- Else (uploading/working/done/failed): `<JobProgress phase={c.phase} stage={c.stage} uploadPercent={c.uploadPct} error={c.error} onRetry={c.retry} onDownload={() => { void c.download(); }} downloading={c.downloading} />` (TypeScript: c.phase here is narrowed; cast with `c.phase as "uploading" | "working" | "done" | "failed"`). If c.phase === "done" && c.error, show the alert p below it too.
