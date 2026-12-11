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

# Task: write apps/web/app/globals.css (Tailwind v4, CSS only)

Output exactly one file: `apps/web/app/globals.css`. Plain CSS for Tailwind v4 (`@import "tailwindcss";` + `@theme`). No JS.

## Must contain, in this order

1. Imports (exactly):
```css
@import "tailwindcss";
@import "@designcodeio/threeui/style.css";
```
(The threeui import stays until a later cleanup; old pages still use it.)

2. Excalifont face:
```css
@font-face {
  font-family: "Excalifont";
  src: url("/fonts/excalifont-latin.woff2") format("woff2");
  font-weight: 400;
  font-style: normal;
  font-display: swap;
}
```

3. `@theme { ... }` with exactly these tokens:
- Colors: `--color-paper: #F7F5EE; --color-paper-2: #EFECE2; --color-card: #FFFFFF; --color-ink: #14201A; --color-ink-2: #3D4A43; --color-ink-3: #5C6862; --color-line: #E4E0D4; --color-forest: #1E5B3A; --color-forest-700: #164A2F; --color-lime: #D4F45C; --color-pen: #2457D6; --color-pill-fg: #E9F7C9; --color-danger: #B42318; --color-ok: #1E7A46;`
- Fonts: `--font-display: "Bricolage Grotesque Variable", "Bricolage Grotesque", ui-sans-serif, system-ui, sans-serif; --font-sans: "DM Sans Variable", "DM Sans", ui-sans-serif, system-ui, sans-serif; --font-mono: "JetBrains Mono", ui-monospace, SFMono-Regular, Menlo, monospace; --font-hand: "Excalifont", "Comic Sans MS", cursive; --font-math: "STIX Two Math", "Cambria Math", "Latin Modern Math", math;`
- Shadows: `--shadow-card: 0 1px 2px rgba(20,32,26,.06); --shadow-lift: 0 30px 60px -30px rgba(20,32,26,.35); --shadow-btn: 0 8px 18px -8px rgba(20,32,26,.45), inset 0 -2px 0 rgba(0,0,0,.25);`
- Easing: `--ease-out-quart: cubic-bezier(.22,1,.36,1);`
- shadcn compat tokens (light): `--color-background: var(--color-paper); --color-foreground: var(--color-ink); --color-primary: var(--color-forest); --color-primary-foreground: #FFFFFF; --color-secondary: var(--color-paper-2); --color-secondary-foreground: var(--color-ink); --color-muted: var(--color-paper-2); --color-muted-foreground: var(--color-ink-3); --color-accent: var(--color-forest); --color-accent-foreground: #FFFFFF; --color-accent-warm: var(--color-forest); --color-destructive: var(--color-danger); --color-destructive-foreground: #FFFFFF; --color-border: var(--color-line); --color-input: var(--color-line); --color-ring: var(--color-forest);`
- Transitional compat so old dark pages stay readable on paper (comment it `/* transitional: remove in brief 60 */`): `--color-ink-soft: var(--color-card); --color-neutral-100: var(--color-ink); --color-neutral-200: var(--color-ink); --color-neutral-300: var(--color-ink-2); --color-neutral-400: var(--color-ink-3); --color-neutral-500: var(--color-ink-3); --color-neutral-600: var(--color-ink-2); --color-neutral-700: var(--color-ink-2); --color-neutral-800: var(--color-line); --color-neutral-900: var(--color-ink); --color-neutral-950: var(--color-ink); --color-red-200: var(--color-danger); --color-red-300: var(--color-danger); --color-red-400: var(--color-danger); --color-green-400: var(--color-ok); --color-emerald-400: var(--color-ok); --color-amber-400: #8A5A00;`

4. Base (unlayered, after @theme):
```css
html { color-scheme: light; scroll-behavior: smooth; -webkit-text-size-adjust: 100%; }
body { background: var(--color-paper); color: var(--color-ink); font-family: var(--font-sans); font-size: 1.0625rem; line-height: 1.6; -webkit-font-smoothing: antialiased; overflow-x: clip; }
```
- `h1, h2, h3 { font-family: var(--font-display); color: var(--color-ink); text-wrap: balance; }`
- `math { font-family: var(--font-math); }`
- `::selection { background: var(--color-lime); color: var(--color-ink); }`
- `:focus-visible { outline: 2px solid var(--color-forest); outline-offset: 2px; }`
- `input, select, textarea { font-size: max(16px, 1rem); }`
- `.skip-link` : visually hidden until focused; when focused it is fixed top-left 12px, z-index 100, background ink, color white, padding 8px 12px, border-radius 10px.
- `.sr-only` must NOT be redefined (Tailwind provides it).

5. Highlighter (used by `<mark class="hl">`):
```
.hl { position: relative; background: none; color: inherit; padding: 0 .08em; white-space: nowrap; isolation: isolate; }
.hl::before { content: ""; position: absolute; inset: 0.52em -0.12em 0.02em -0.08em; background: var(--color-lime); border-radius: 6px 14px 8px 12px; transform: rotate(-1.5deg) scaleX(0); transform-origin: left center; z-index: -1; animation: hl-draw 600ms var(--ease-out-quart) 300ms forwards; }
@keyframes hl-draw { to { transform: rotate(-1.5deg) scaleX(1); } }
```

6. Reveal (only after JS adds `js-reveal` to `<html>`):
```
.js-reveal [data-reveal] { opacity: 0; transform: translateY(12px); transition: opacity 600ms var(--ease-out-quart), transform 600ms var(--ease-out-quart); }
.js-reveal [data-reveal].is-in { opacity: 1; transform: none; }
```

7. Transitional unlayered overrides for old dark utility classes (comment `/* transitional: remove in brief 60 */`). Selectors must escape the slash, e.g. `.border-white\/10`:
- `.border-white\/5, .border-white\/10, .border-white\/15, .border-white\/20, .border-white\/25` → `border-color: var(--color-line);`
- `.hover\:border-white\/25:hover, .hover\:border-white\/40:hover` → `border-color: var(--color-ink-3);`
- `.divide-white\/10 > :not(:last-child)` → `border-color: var(--color-line);`
- `.bg-white\/5, .bg-white\/10, .bg-black\/40` → `background-color: var(--color-paper-2);`
- `.text-white\/70, .text-white\/90` → `color: var(--color-ink-2);`

8. Reduced motion:
```
@media (prefers-reduced-motion: reduce) {
  html { scroll-behavior: auto; }
  *, *::before, *::after { animation-duration: 1ms !important; animation-iteration-count: 1 !important; transition-duration: 1ms !important; }
  .hl::before { animation: none; transform: rotate(-1.5deg) scaleX(1); }
  .js-reveal [data-reveal] { opacity: 1; transform: none; }
}
```

Do NOT include any `.mp-header`, `.atd-modern`, `.shader-frame` rules (the old dock is removed). Keep it under 200 lines.
