# MathPipe — DESIGN.md (Sketchbook, shared with Startplate)

Approved 2026-12-11 from `.boss/mockups/B1-sketchbook-desktop-preview.jpg` and `B1-sketchbook-mobile-preview.jpg`.
This is the same design system as startplate.dev (`/Volumes/Arhan/Claude/startplate-site/DESIGN.md`): a founder's sketchbook. Warm paper, ink, one forest-green action, a lime highlighter, blue-pen hand notes. Feel references: DataFast (airy light hero, demo in a browser frame, hand-written notes) and ShipFast (highlighted headline words, founder voice). Study their feel only; never copy their copy, colours, logos or layouts.
MathPipe's own signature: **real typeset math** (MathML) everywhere a demo shows an equation. Never ASCII math like `x = (-b ± √(b²-4ac)) / 2a` in a demo.

## 1. Colour tokens (light only for v1)
| Token | Hex | Role |
|---|---|---|
| `--paper` | `#F7F5EE` | page background |
| `--paper-2` | `#EFECE2` | alt section band, hover fill |
| `--card` | `#FFFFFF` | cards, browser frame, pricing, inputs |
| `--ink` | `#14201A` | headings, body text, dark pill background |
| `--ink-2` | `#3D4A43` | secondary text (8.5:1 on paper) |
| `--ink-3` | `#5C6862` | meta text, captions (5.3:1 on paper, 5.8:1 on card; lowest allowed for small text) |
| `--line` | `#E4E0D4` | borders, dividers |
| `--forest` | `#1E5B3A` | primary buttons, links, focus ring (white on forest 8.0:1) |
| `--forest-700` | `#164A2F` | primary hover/active |
| `--lime` | `#D4F45C` | highlighter swipe, "OMML" pill, badges (background only) |
| `--pen` | `#2457D6` | hand-written notes and arrows only (5.7:1 on paper) |
| `--pill-fg` | `#E9F7C9` | text on the `--ink` pill |
| `--danger` | `#B42318` | errors (failed jobs, form errors) |
| `--ok` | `#1E7A46` | success (job done) |

Rules:
- Lime is a background only. Text on lime is `--ink`.
- Pen blue only for hand notes and decorative arrows. Never links or buttons.
- One filled forest button per viewport. Nav action ("Sign in", or "Dashboard" when signed in) is a ghost button. Secondary actions are ghost: 1.5px ink border, ink text.
- No gradients, no glass, no glow, no chrome, no WebGL. The only exception is a 35% lime fill under a usage sparkline in the dashboard.

## 2. Typography
Self-host every font (no Google Fonts at runtime):
- `@fontsource-variable/bricolage-grotesque`
- `@fontsource-variable/dm-sans`
- `@fontsource/jetbrains-mono` (400, 600)
- Excalifont latin subset: copy `/Volumes/Arhan/Claude/portfolio/public/fonts/excalifont-latin.woff2` to `apps/web/public/fonts/excalifont-latin.woff2`, licensed SIL OFL 1.1; put `OFL.txt` beside it.
- Math: browser-native MathML with `font-family: "STIX Two Math", "Cambria Math", "Latin Modern Math", math` (system fonts; no download).

| Role | Family | Weight | Size | Line height | Tracking |
|---|---|---|---|---|---|
| Display h1 | Bricolage Grotesque | 800 | `clamp(2.5rem, 1.6rem + 3.6vw, 4rem)` (40→64px) | 1.04 | -0.03em |
| h2 | Bricolage Grotesque | 800 | `clamp(2rem, 1.5rem + 2vw, 3rem)` | 1.08 | -0.025em |
| h3 | Bricolage Grotesque | 700 | 1.375rem | 1.2 | -0.01em |
| Body | DM Sans | 400 | 1.0625rem (17px) | 1.6 | 0 |
| Lead | DM Sans | 400 | 1.1875rem (19px) | 1.55 | 0 |
| Small/meta | DM Sans | 500 | 0.875rem | 1.5 | 0 |
| Mono (file names, URLs, counts) | JetBrains Mono | 400/600 | 0.9375rem | 1.5 | 0 |
| Hand note | Excalifont | 400 | 1.375–1.75rem | 1.15 | 0 |
| Stat number | Bricolage Grotesque | 800 | 2rem | 1 | -0.02em |

Rules:
- No uppercase eyebrow above the h1.
- One h1 per page, at most 8 words on the home hero.
- Excalifont only for notes of 6 words or fewer and diagram labels. Visible note text that repeats nearby text gets `aria-hidden="true"`.
- Inputs at least 16px.

## 3. Spacing, radius, elevation
- 4px scale: 4, 8, 12, 16, 24, 32, 48, 64, 96, 128.
- Section padding 96px desktop, 64px mobile. Container max 1160px (text pages 720px). Gutters 24px mobile, 48px desktop.
- Radius: buttons/inputs 10px, cards 14px, browser frame 14px, pills 999px. Highlighter radius `6px 14px 8px 12px`, rotate -1.5deg.
- Shadows (neutral only): `--shadow-card: 0 1px 2px rgba(20,32,26,.06)`; `--shadow-lift: 0 30px 60px -30px rgba(20,32,26,.35)` (browser frame only); `--shadow-btn: 0 8px 18px -8px rgba(20,32,26,.45), inset 0 -2px 0 rgba(0,0,0,.25)`.

## 4. Components
- **Logo:** forest rounded square (radius 8px) with a lime "Σ" glyph, then wordmark "mathpipe" in Bricolage 800, 21px, ink. SVG, no image file.
- **Nav:** links Convert, Features, Pricing, Guides. Right: ghost "Sign in" (or "Dashboard" when signed in). Sticky after 80px with paper at 92% and a bottom line. Below 1024px: a text "Menu" button (44px) opens a sheet; Esc closes it, focus is trapped while open, links are 48px tall.
- **Highlighter:** `<mark>` with a `::before` lime swipe. Draws left to right once (scaleX 0→1, 600ms, ease-out-quart, 300ms delay). Static with reduced motion.
- **File pill (hero):** ink background, `--pill-fg` text, mono. Shows a PDF icon + "choose-a-file.pdf" + upload icon. It is a `<Link href="/convert">` (accessible name "Choose a PDF to convert"); a file picker cannot hand a file across pages, so the real picker lives on /convert.
- **Upload card (/convert and mobile hero):** card background, 1.5px dashed `--line` border turning forest on drag-over, text "Drop a PDF or tap to choose", meta "PDF up to your plan's page limit". Keyboard: Enter/Space opens the picker.
- **Buttons:** primary forest, white text, `--shadow-btn`, hover forest-700, pressed 1px down. Bordered secondary (`variant="outline"` in button.tsx) = 1.5px ink border; `ghost` = borderless text button with paper-2 hover. Min height 44px for every size. Focus ring 2px forest + 2px paper offset.
- **Browser frame:** card, radius 14px, `--shadow-lift`, bar with 3 neutral dots and a mono URL pill ("mathpipe.com/convert").
- **Before/after specimen (signature):** inside the browser frame. Left "PDF" column, right "Word" column, centre lime pill "OMML". Both sides render the same MathML: quadratic formula, a 2×2 matrix, a 3-row table. Columns stack vertically below 1024px so nothing overflows at 375px. Each visual `<math>` is `aria-hidden="true"` next to `sr-only` text (e.g. "x equals minus b plus or minus the square root of b squared minus 4 a c, all over 2 a"). The Word side wraps the formula in a selection box (1px pen-blue outline with 6 square handles) and a text caret, so it reads as editable. Text alternative: a visually hidden sentence describing the before/after.
- **Hand note:** absolutely positioned Excalifont note, ±3–7deg rotation, hand-drawn SVG arrow (static SVG path, no rough.js). Below 1024px notes become inline and never overlap content.
- **Stat card:** white card, radius 14px, label (small, ink-3) over a stat number (forest). Only show real numbers (from the user's own job) or label them "Sample".
- **Job progress (convert):** steps Upload → Analyse → Convert → Download as a horizontal list (vertical below 640px). States: idle, uploading (percent), queued, working (real stage name from the API, no invented percent), done (forest tick + "Download .docx" primary button), failed (danger text with the reason and a "Try again" ghost button). `aria-live="polite"` for stage changes.
- **Feature card, FAQ (`<details>`), comparison table, pricing card, footer:** as Startplate DESIGN.md §4. Pricing uses `lib/plans.ts` tiers (region prices, INR for India). Remove "(coming soon)" rows from paid plan cards.
- **Dashboard/admin:** same tokens; plain tables with 1px `--line` rows, no cards-in-cards.

## 5. Home sections
1. Hero: h1 "Turn math PDFs into" + highlighted "editable Word docs". Lead "Equations become real Word equations you can click and change. Tables, graphs and two-column layouts survive the trip." File pill + "Convert a PDF free →". Meta "Free: 10 pages a month · no card · files auto-deleted". Notes "real equations, not images ↓" and "try it, it's real".
2. Before/after specimen in the browser frame, three stat cards labelled "Sample".
3. What survives: 6 feature cards (equations, matrices, tables, figures & captions, two-column layout, headings & numbering).
4. How it works: 3 steps (drop, we convert, download .docx).
5. Pricing (4 tiers from `lib/plans.ts`).
6. FAQ (from `lib/faq.ts`, shared with /faq), then final call to action and footer.

## 6. Motion
CSS only (remove lenis/SmoothScroll, three, threeui). Micro 150ms, UI 250ms, reveal 600ms, easing `cubic-bezier(.22,1,.36,1)`. Section reveal: fade + 12px rise once, only for below-the-fold sections marked `data-reveal` (the hero is never hidden). Hidden state only after JS adds `js-reveal` to `<html>`. `prefers-reduced-motion: reduce` disables transforms and draw-ons. Animate transform and opacity only.

## 7. Breakpoints
0–639 one column, hero left-aligned, upload card full width, notes inline. 640–1023 two-column grids, sheet menu. 1024+ full layout, absolute notes. Every width: no horizontal scroll, tap targets ≥ 44px, h1 never clips.

## 8. Accessibility
WCAG 2.2 AA. Skip link, landmarks, visible focus. Decorative SVG and notes `aria-hidden`. MathML has `alttext`/visually hidden text equivalents.

## 9. Performance
LCP < 2.0s mobile; hero has no images (h1 is LCP). Fonts via fontsource with `font-display: swap`; no manual preload. Home JS < 60KB gzip after removing three/threeui/lenis/motion.
