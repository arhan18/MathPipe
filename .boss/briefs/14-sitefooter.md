
# Task: write apps/web/components/site/SiteFooter.tsx
Output exactly one file: `apps/web/components/site/SiteFooter.tsx`. Server component.

## Design tokens (Tailwind v4 theme names already defined in globals.css — use only these)
colors: paper, paper-2, card, ink, ink-2, ink-3, line, forest, forest-700, lime, pen, pill-fg, danger, ok
e.g. `bg-paper`, `text-ink-2`, `border-line`, `bg-forest hover:bg-forest-700`.
fonts: `font-display` (Bricolage 800 headings), `font-sans` (DM Sans), `font-mono` (JetBrains Mono), `font-hand` (Excalifont notes), `font-[family-name:var(--font-math)]` for math.
shadows: `shadow-card`, `shadow-lift`, `shadow-btn`. Radius: buttons/inputs `rounded-[10px]`, cards `rounded-[14px]`, pills `rounded-full`.
Import helper: `import { cn } from "@/lib/utils";` (clsx + tailwind-merge).
React 19 + TypeScript strict. Return type `React.JSX.Element` (no global JSX namespace) — `import type * as React from "react";` only if you reference React types without importing React.
No raw hex colors in className. No inline styles except CSS custom transform rotation where stated.

Imports exactly:
```ts
import Link from "next/link";
import { Logo } from "@/components/site/Logo";
```
`export function SiteFooter(): React.JSX.Element` (add `import type * as React from "react";`).
Layout: `<footer>` with border-t border-line bg-paper-2; inner mx-auto max-w-[1160px] px-6 lg:px-12 py-16; grid gap-10 md:grid-cols-[1.4fr_1fr_1fr_1fr].
Column 1: Logo, then a p (mt-3 max-w-xs text-sm text-ink-2): "The PDF-to-Word converter built for math and STEM. Equations stay editable."
Columns 2–4 are `<nav aria-label="...">` with a heading p (text-sm font-semibold text-ink) and a ul (mt-3 space-y-2 text-sm) of links (text-ink-2 hover:text-ink hover:underline underline-offset-4, each link inline-block min-h-6 py-0.5):
- aria-label "Product", heading "Product": Features /features, Pricing /pricing, How it works /how-it-works, FAQ /faq
- aria-label "Resources", heading "Resources": Blog /blog, Guides /guides, Compare /compare, Contact /contact
- aria-label "Legal", heading "Trust": Privacy /privacy, Terms /terms, Security /security, Refunds /refund-policy
Bottom row (mt-12 border-t border-line pt-6 text-xs text-ink-3): "© {new Date().getFullYear()} MathPipe".
