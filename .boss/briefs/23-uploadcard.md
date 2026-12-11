
# Task: write apps/web/components/site/UploadCard.tsx
Output exactly one file: `apps/web/components/site/UploadCard.tsx`. Starts with "use client". Under 90 lines.
Tokens: paper, paper-2, card, ink, ink-2, ink-3, line, forest. Radius cards rounded-[14px].
Imports exactly:
```ts
"use client";
import { useRef, useState } from "react";
import { Upload } from "lucide-react";
import { cn } from "@/lib/utils";
```
```ts
export function UploadCard(p: { onFiles: (files: FileList) => void; selectedNames: string[]; multiple: boolean; disabled?: boolean }): React.JSX.Element
```
(add `import type * as React from "react";`)
- A `<button type="button">` (block w-full rounded-[14px] border-[1.5px] border-dashed bg-card px-6 py-12 text-center transition-colors, min-h-[180px]) that clicks a hidden input; border-line normally, border-forest bg-paper-2 while dragging (dragOver state). onDragOver preventDefault + set dragging; onDragLeave unset; onDrop preventDefault, unset, if files length call onFiles. disabled → opacity-60 cursor-not-allowed, ignore clicks/drops.
- Inside: Upload icon (h-6 w-6 text-forest mx-auto, aria-hidden); a span (mt-3 block font-display text-xl font-bold text-ink) = selectedNames.length ? (selectedNames.length === 1 ? "1 PDF ready" : `${selectedNames.length} PDFs ready`) : "Drop a PDF or tap to choose"; a span (mt-1 block text-sm text-ink-3 break-words) = selectedNames.length ? selectedNames.join(", ") : "PDF files · your plan's page limit applies".
- Hidden input: `<input ref type="file" accept="application/pdf,.pdf" multiple={p.multiple} className="sr-only" tabIndex={-1} aria-hidden="true" onChange={(e) => { if (e.target.files?.length) p.onFiles(e.target.files); e.target.value = ""; }} />`
- The button has aria-label "Choose PDF files to convert" when nothing selected, otherwise "Change selected PDF files".
