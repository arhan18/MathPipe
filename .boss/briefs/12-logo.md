
# Task: write apps/web/components/site/Logo.tsx
Output exactly one file: `apps/web/components/site/Logo.tsx`. Server component (no "use client").

## Design tokens (Tailwind v4 theme names already defined in globals.css — use only these)
colors: paper, paper-2, card, ink, ink-2, ink-3, line, forest, forest-700, lime, pen, pill-fg, danger, ok
e.g. `bg-paper`, `text-ink-2`, `border-line`, `bg-forest hover:bg-forest-700`.
fonts: `font-display` (Bricolage 800 headings), `font-sans` (DM Sans), `font-mono` (JetBrains Mono), `font-hand` (Excalifont notes), `font-[family-name:var(--font-math)]` for math.
shadows: `shadow-card`, `shadow-lift`, `shadow-btn`. Radius: buttons/inputs `rounded-[10px]`, cards `rounded-[14px]`, pills `rounded-full`.
Import helper: `import { cn } from "@/lib/utils";` (clsx + tailwind-merge).
React 19 + TypeScript strict. Return type `React.JSX.Element` (no global JSX namespace) — `import type * as React from "react";` only if you reference React types without importing React.
No raw hex colors in className. No inline styles except CSS custom transform rotation where stated.

```ts
export function Logo({ className }: { className?: string }): React.JSX.Element
```
Renders a `<span>` (inline-flex items-center gap-2) containing:
1. An inline SVG 28x28, viewBox "0 0 28 28", aria-hidden="true": a rounded square `<rect width="28" height="28" rx="8" class="fill-forest"/>` (use className="fill-forest") and a sigma glyph path drawn as a stroke with className="stroke-lime", fill none, strokeWidth 2.6, strokeLinecap round, strokeLinejoin round, d="M19 8H9.5l5.5 6-5.5 6H19".
2. The wordmark text "mathpipe" in a span: font-display font-extrabold text-[1.3125rem] tracking-[-0.02em] text-ink.
Apply `cn("inline-flex items-center gap-2", className)` to the outer span. No link inside (callers wrap it in a Link).
