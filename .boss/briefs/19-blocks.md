
# Task: write apps/web/components/site/blocks.tsx
Output exactly one file: `apps/web/components/site/blocks.tsx`. Server component (no "use client").

## Design tokens (Tailwind v4 theme names already defined in globals.css — use only these)
colors: paper, paper-2, card, ink, ink-2, ink-3, line, forest, forest-700, lime, pen, pill-fg, danger, ok
e.g. `bg-paper`, `text-ink-2`, `border-line`, `bg-forest hover:bg-forest-700`.
fonts: `font-display` (Bricolage 800 headings), `font-sans` (DM Sans), `font-mono` (JetBrains Mono), `font-hand` (Excalifont notes), `font-[family-name:var(--font-math)]` for math.
shadows: `shadow-card`, `shadow-lift`, `shadow-btn`. Radius: buttons/inputs `rounded-[10px]`, cards `rounded-[14px]`, pills `rounded-full`.
Import helper: `import { cn } from "@/lib/utils";` (clsx + tailwind-merge).
React 19 + TypeScript strict. Return type `React.JSX.Element` (no global JSX namespace) — `import type * as React from "react";` only if you reference React types without importing React.
No raw hex colors in className. No inline styles except CSS custom transform rotation where stated.
Imports: `import type * as React from "react";` and `import { cn } from "@/lib/utils";`
Exports (exact signatures):
```ts
export function Section(p: { id?: string; band?: boolean; narrow?: boolean; className?: string; reveal?: boolean; children: React.ReactNode }): React.JSX.Element
export function StatCard(p: { label: string; value: string; sample?: boolean }): React.JSX.Element
export function FeatureCard(p: { title: string; body: string; icon: React.ReactNode }): React.JSX.Element
export function Faq(p: { items: Array<{ q: string; a: string }> }): React.JSX.Element
```
- Section: `<section id={id}>` with py-16 lg:py-24, plus bg-paper-2 when band. data-reveal attribute present only when reveal is true. Inner div: mx-auto px-6 lg:px-12, max-w-[720px] when narrow else max-w-[1160px]. className goes on the section.
- StatCard: div rounded-[14px] border border-line bg-card px-5 py-4 shadow-card text-center. p label text-sm font-medium text-ink-3; if sample, append a span " · Sample" inside the label p. p value mt-1 font-display text-[2rem] font-extrabold leading-none tracking-[-0.02em] text-forest.
- FeatureCard: article rounded-[14px] border border-line bg-card p-6 shadow-card. Icon wrapper span (inline-flex h-10 w-10 items-center justify-center rounded-[10px] bg-paper-2 text-forest, aria-hidden). h3 mt-4 font-display text-[1.375rem] font-bold leading-tight tracking-[-0.01em]. p mt-2 text-ink-2.
- Faq: div divide-y divide-line border-y border-line. Each item a native `<details className="group">`; `<summary>` is flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 py-4 font-display text-lg font-bold text-ink [&::-webkit-details-marker]:hidden, with the question text and a span (aria-hidden) showing "+" that becomes "−" via group-open (two spans: one `group-open:hidden` "+", one `hidden group-open:inline` "−", text-2xl text-forest). Answer p pb-5 pr-8 text-ink-2.
