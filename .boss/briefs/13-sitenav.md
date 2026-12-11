
# Task: write apps/web/components/site/SiteNav.tsx
Output exactly one file: `apps/web/components/site/SiteNav.tsx`. Starts with "use client".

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
"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Logo } from "@/components/site/Logo";
import { supabaseBrowser } from "@/lib/supabase-client";
import { cn } from "@/lib/utils";
```
Export: `export function SiteNav(): React.JSX.Element` (use `import type { JSX } from "react"` is NOT allowed; write the return type as React.JSX.Element and add `import type * as React from "react";`).

Links (in order): Convert /convert, Features /features, Pricing /pricing, Guides /guides.
Behaviour:
- Session: in a useEffect, call `supabaseBrowser().auth.getSession()` (reads local storage, no network). If `data.session` exists set signedIn=true. Wrap in try/catch; on any error stay signed out. NEVER call getUser().
- Right action: a ghost-bordered link — if signedIn: "Dashboard" → /dashboard, else "Sign in" → /login. Classes: inline-flex min-h-11 items-center rounded-[10px] border-[1.5px] border-ink px-4 text-sm font-semibold text-ink hover:bg-paper-2.
- Sticky: `<header>` is `sticky top-0 z-40`. After window.scrollY > 80 (passive scroll listener) add `bg-paper/92 backdrop-blur-[2px] border-b border-line`; otherwise `bg-transparent border-b border-transparent`.
- Inner container: mx-auto flex h-16 max-w-[1160px] items-center justify-between px-6 lg:px-12.
- Logo wrapped in `<Link href="/" aria-label="MathPipe home">`.
- Desktop (lg and up): `<nav aria-label="Main">` with the 4 links as text links: text-[0.9375rem] font-medium text-ink-2 hover:text-ink, aria-current="page" when pathname starts with the href, current link gets text-ink underline decoration-lime decoration-[3px] underline-offset-8.
- Mobile (below lg): a `<button>` with visible text "Menu" (min-h-11 px-4 rounded-[10px] border-[1.5px] border-ink text-sm font-semibold), aria-expanded, aria-controls="site-menu". Opens a sheet: fixed inset-0 z-50 bg-paper, with a top bar (Logo + a "Close" text button min-h-11), then a list of the 4 links plus the Sign in/Dashboard link, each a block min-h-12 py-3 text-xl font-display font-bold text-ink border-b border-line. role="dialog" aria-modal="true" aria-label="Menu" id="site-menu".
- Sheet: Esc closes; focus moves to the Close button on open and back to the Menu button on close; Tab/Shift+Tab are trapped inside the sheet (query focusable elements `a[href],button:not([disabled])` inside the sheet ref); body scroll locked while open (document.body.style.overflow = "hidden", restore on close); closes when pathname changes.
Keep it under 170 lines.
