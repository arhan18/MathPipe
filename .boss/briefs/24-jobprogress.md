
# Task: write apps/web/components/site/JobProgress.tsx
Output exactly one file: `apps/web/components/site/JobProgress.tsx`. Starts with "use client". Under 110 lines.
Tokens: paper-2, card, ink, ink-2, ink-3, line, forest, lime, danger, ok. Fonts font-display, font-mono.
Imports exactly:
```ts
"use client";
import type * as React from "react";
import { Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
```
`Button` accepts `variant?: "default" | "outline" | "ghost" | ...`, `size?: "default" | "lg" | ...`, normal button props.
```ts
export function JobProgress(p: { phase: "uploading" | "working" | "done" | "failed"; stage: string | null;
  uploadPercent: number | null; error: string | null; onRetry: () => void; onDownload: () => void; downloading: boolean }): React.JSX.Element
```
Steps (labels): ["Upload", "Analyse", "Convert", "Download"]. Active index:
- phase uploading → 0
- phase working: stage in ["queued","analyzing"] → 1; any other non-null stage → 2; null → 1
- phase done → 3 (all four complete)
- phase failed → keep the index the job reached: same rule as working
Render a card (rounded-[14px] border border-line bg-card p-6 shadow-card):
1. `<ol>` (flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-2) of steps. Each li: flex items-center gap-2 text-sm font-semibold. Circle span (h-7 w-7 rounded-full inline-flex items-center justify-center text-xs): completed (i < index, or done) = bg-forest text-white with Check icon h-4 w-4 aria-hidden; current (i === index and not done) = border-2 border-forest text-forest showing i+1, or border-danger text-danger when failed; future = border border-line text-ink-3. Label span text-ink (current/complete) or text-ink-3. Between steps on sm+ a connector span (hidden sm:block h-px w-8 bg-line, aria-hidden). li gets aria-current="step" when current.
2. Status line (mt-5) inside `<div aria-live="polite">`:
   - uploading: p "Uploading…" + if uploadPercent !== null a bar: div h-2 w-full rounded-full bg-paper-2 mt-2 with inner div h-full rounded-full bg-forest, style width `${uploadPercent}%` (inline style allowed here), plus sr-only text `${uploadPercent}%`.
   - working: p font-medium text-ink "Working on it" + span font-mono text-ink-3 ` — ${p.stage ?? "queued"}`; p text-sm text-ink-3 mt-1 "You can close this tab. The job keeps running and appears in your History."
   - done: p font-display text-xl font-bold text-ok "Your Word document is ready." then mt-4 flex gap-3 flex-wrap: Button size="lg" onClick onDownload disabled downloading → text downloading ? "Preparing…" : "Download .docx"; Button variant="outline" size="lg" onClick onRetry → "Convert another PDF".
   - failed: p role="alert" font-medium text-danger with p.error ?? "Conversion failed. Please try again." then Button variant="outline" size="lg" className="mt-4" onClick onRetry → "Try again".
