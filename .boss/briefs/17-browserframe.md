
# Task: write apps/web/components/site/BrowserFrame.tsx
Output exactly one file: `apps/web/components/site/BrowserFrame.tsx`. Server component.

## Design tokens (Tailwind v4 theme names already defined in globals.css — use only these)
colors: paper, paper-2, card, ink, ink-2, ink-3, line, forest, forest-700, lime, pen, pill-fg, danger, ok
e.g. `bg-paper`, `text-ink-2`, `border-line`, `bg-forest hover:bg-forest-700`.
fonts: `font-display` (Bricolage 800 headings), `font-sans` (DM Sans), `font-mono` (JetBrains Mono), `font-hand` (Excalifont notes), `font-[family-name:var(--font-math)]` for math.
shadows: `shadow-card`, `shadow-lift`, `shadow-btn`. Radius: buttons/inputs `rounded-[10px]`, cards `rounded-[14px]`, pills `rounded-full`.
Import helper: `import { cn } from "@/lib/utils";` (clsx + tailwind-merge).
React 19 + TypeScript strict. Return type `React.JSX.Element` (no global JSX namespace) — `import type * as React from "react";` only if you reference React types without importing React.
No raw hex colors in className. No inline styles except CSS custom transform rotation where stated.
Imports: `import type * as React from "react";` and `import { cn } from "@/lib/utils";`
```ts
export function BrowserFrame(props: { url: string; children: React.ReactNode; className?: string }): React.JSX.Element
```
Markup: `<figure>` with cn("overflow-hidden rounded-[14px] border border-line bg-card shadow-lift", className).
Top bar: div flex h-11 items-center gap-3 border-b border-line px-4; three dots (span h-2.5 w-2.5 rounded-full bg-line, aria-hidden); then a span with the url: rounded-full bg-paper-2 px-3 py-1 font-mono text-xs text-ink-3 (truncate, max-w-[70%]).
Body: div with the children (no padding; children decide).
