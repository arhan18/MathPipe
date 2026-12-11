
# Task: write apps/web/components/site/HandNote.tsx
Output exactly one file: `apps/web/components/site/HandNote.tsx`. Server component.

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
export function HandNote(props: {
  children: React.ReactNode;
  className?: string;
  rotate?: number;            // degrees, default -4
  arrow?: "down" | "down-left" | "down-right" | "none"; // default "down"
  decorative?: boolean;       // default true -> aria-hidden="true" on the root
}): React.JSX.Element
```
Root: `<span>` with `cn("inline-flex flex-col items-start gap-1 font-hand text-[1.375rem] leading-[1.15] text-pen lg:text-[1.625rem]", className)`, style `{{ transform: `rotate(${rotate}deg)` }}` (the only inline style allowed), aria-hidden when decorative.
Inside: a span with the children, then (unless arrow === "none") an inline SVG (width 56, height 44, viewBox "0 0 56 44", fill none, className "stroke-pen", strokeWidth 2, strokeLinecap round, strokeLinejoin round, aria-hidden) with a hand-drawn curved arrow path:
- down: d="M28 2c-3 12 2 24 -2 36M19 30l7 9 8-8"
- down-left: d="M46 2C38 14 26 24 10 36M10 24v12h13"
- down-right: d="M10 2c8 12 20 22 36 34M46 24v12H33"
Add className "self-center" to the svg for "down", "self-start" for "down-left", "self-end" for "down-right".
