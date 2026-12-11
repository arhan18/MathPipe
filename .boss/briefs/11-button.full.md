IMPORTANT: Do NOT call any tools, do NOT read files, and do NOT run shell commands. Output ONLY exact === FILE: relative/path.ext === ... === END === blocks as plain text.

# Worker rules
- Output format per file, nothing else outside blocks:
  === FILE: relative/path.ext ===
  <full file contents>
  === END ===
- Write only the files named in the brief. Full file contents, no diffs, no "rest unchanged".
- Use exactly the imports, interfaces, and copy given in the brief. Invent nothing.
- Stack: Next.js App Router + TypeScript (strict) + Tailwind. Server components by default; "use client" only when needed.
- Design: use only the tokens/CSS variables from DESIGN.md (colors, fonts, spacing). No raw hex or arbitrary px in components.
- Accessibility: semantic HTML, one h1 per page, alt text on images, visible focus states, WCAG AA contrast, buttons are <button>, links are <a>/<Link>.
- Real copy only: use the exact text given in the brief. Never invent business names, phone numbers, prices, or testimonials.
- Banned: lorem ipsum, TODO, FIXME, placeholder, "your text here", console.log leftovers.

# Task: rewrite apps/web/components/ui/button.tsx (restyle only, keep API)
Output exactly one file: `apps/web/components/ui/button.tsx`.

## Design tokens (Tailwind v4 theme names already defined in globals.css — use only these)
colors: paper, paper-2, card, ink, ink-2, ink-3, line, forest, forest-700, lime, pen, pill-fg, danger, ok
e.g. `bg-paper`, `text-ink-2`, `border-line`, `bg-forest hover:bg-forest-700`.
fonts: `font-display` (Bricolage 800 headings), `font-sans` (DM Sans), `font-mono` (JetBrains Mono), `font-hand` (Excalifont notes), `font-[family-name:var(--font-math)]` for math.
shadows: `shadow-card`, `shadow-lift`, `shadow-btn`. Radius: buttons/inputs `rounded-[10px]`, cards `rounded-[14px]`, pills `rounded-full`.
Import helper: `import { cn } from "@/lib/utils";` (clsx + tailwind-merge).
React 19 + TypeScript strict. Return type `React.JSX.Element` (no global JSX namespace) — `import type * as React from "react";` only if you reference React types without importing React.
No raw hex colors in className. No inline styles except CSS custom transform rotation where stated.

Keep this exact API (other files import it): named exports `Button` (React.forwardRef<HTMLButtonElement, ButtonProps>, displayName "Button") and `buttonVariants` (cva). `ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement>, VariantProps<typeof buttonVariants> { asChild?: boolean }`. asChild uses `Slot` from "@radix-ui/react-slot". Imports exactly:
```ts
import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";
```
Variant names must stay: variant = default | destructive | outline | secondary | ghost | link; size = default | sm | lg | icon. Defaults: variant default, size default.
Base classes: inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-[10px] font-sans font-semibold transition-[background-color,border-color,color,transform] duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest active:translate-y-px disabled:pointer-events-none disabled:opacity-50
Variants:
- default: bg-forest text-white shadow-btn hover:bg-forest-700
- destructive: bg-danger text-white hover:opacity-90
- outline: border-[1.5px] border-ink bg-transparent text-ink hover:bg-paper-2
- secondary: bg-paper-2 text-ink hover:bg-line
- ghost: bg-transparent text-ink hover:bg-paper-2
- link: text-forest underline-offset-4 hover:underline
Sizes (all at least 44px tall):
- default: min-h-11 px-5 text-[0.9375rem]
- sm: min-h-11 px-4 text-sm
- lg: min-h-12 px-7 text-base
- icon: h-11 w-11
