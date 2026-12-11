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

# Task: rewrite apps/web/app/page.tsx (home page)
Output exactly one file: `apps/web/app/page.tsx`. Async server component. Under 200 lines.

## Tokens (Tailwind v4 theme names; use only these)
colors: paper, paper-2, card, ink, ink-2, ink-3, line, forest, forest-700, lime, pen, pill-fg. fonts: font-display (Bricolage, use font-extrabold for h1/h2), font-sans, font-mono, font-hand. shadows: shadow-card, shadow-btn, shadow-lift. Radius: buttons rounded-[10px], cards rounded-[14px], pills rounded-full.
Type scale: h1 `text-[clamp(2.5rem,1.6rem+3.6vw,4rem)] leading-[1.04] tracking-[-0.03em] font-extrabold`; h2 `text-[clamp(2rem,1.5rem+2vw,3rem)] leading-[1.08] tracking-[-0.025em] font-extrabold`; lead `text-[1.1875rem] leading-[1.55] text-ink-2`.

## Imports exactly
```ts
import Link from "next/link";
import { Sigma, Grid3x3, Table2, Images, Columns2, ListOrdered, Upload, FileText } from "lucide-react";
import { Highlight } from "@/components/site/Highlight";
import { HandNote } from "@/components/site/HandNote";
import { BrowserFrame } from "@/components/site/BrowserFrame";
import { BeforeAfter } from "@/components/site/MathSpecimen";
import { Section, StatCard, FeatureCard, Faq } from "@/components/site/blocks";
import { PricingCards } from "@/components/ui/pricing-cards";
import { tiersForCountry } from "@/lib/plans";
import { resolveCountry } from "@/lib/region";
import { SoftwareAppJsonLd } from "@/components/seo-landing";
import { canonical } from "@/lib/seo";
import { FAQ } from "@/lib/faq";
```
Component signatures you may rely on: `HandNote({children, className?, rotate?: number, arrow?: "down"|"down-left"|"down-right"|"none", decorative?: boolean})`; `BrowserFrame({url, children, className?})`; `Section({id?, band?, narrow?, className?, reveal?, children})`; `StatCard({label, value, sample?})`; `FeatureCard({title, body, icon})`; `Faq({items: {q,a}[]})`; `PricingCards({tiers, containerClassName?, className?})`; `tiersForCountry(country: string)`; `resolveCountry(): Promise<string>`.

## Metadata
```ts
export const metadata = {
  title: { absolute: "MathPipe — Math PDF to Editable Word Converter" },
  description: "Convert math PDFs into Word documents with native, editable equations. Tables, figures and two-column layouts are kept. Free for 10 pages a month.",
  alternates: { canonical: canonical("/") },
};
```

## Page (`export default async function HomePage()`), first line: `const tiers = tiersForCountry(await resolveCountry());` Render `<SoftwareAppJsonLd />` first.

1. Hero `<section className="relative mx-auto max-w-[1160px] px-6 pt-12 pb-10 lg:px-12 lg:pt-20">`, content `text-left sm:text-center`:
   - h1: `Turn math PDFs into <br className="hidden sm:inline" /><Highlight>editable Word docs</Highlight>`
   - p lead (mt-5, sm:mx-auto max-w-[620px]): "Equations become real Word equations you can click and change. Tables, graphs and two-column layouts survive the trip."
   - Row (mt-8 flex flex-col gap-3 sm:flex-row sm:justify-center):
     a) `<Link href="/convert" aria-label="Choose a PDF to convert">` styled as the ink file pill: inline-flex min-h-12 items-center justify-center gap-3 rounded-[10px] bg-ink px-5 font-mono text-[0.9375rem] text-pill-fg hover:bg-ink-2. Content: `<FileText aria-hidden className="h-4 w-4" />` + span "choose-a-file.pdf" + `<Upload aria-hidden className="h-4 w-4" />`.
     b) `<Link href="/convert">` primary: inline-flex min-h-12 items-center justify-center rounded-[10px] bg-forest px-6 font-semibold text-white shadow-btn hover:bg-forest-700, text "Convert a PDF free →".
   - p meta (mt-4 text-sm font-medium text-ink-3): "Free: 10 pages a month · Word equations, not images"
   - Desktop notes (only lg): `<HandNote className="absolute right-6 top-16 hidden lg:inline-flex" rotate={6} arrow="down-left">real equations, not images</HandNote>` and `<HandNote className="absolute left-8 bottom-0 hidden lg:inline-flex" rotate={-6} arrow="down-right">try it, it's real</HandNote>`.
2. Demo `<div className="mx-auto max-w-[1060px] px-6 lg:px-12">`: `<BrowserFrame url="mathpipe.com/convert"><BeforeAfter /></BrowserFrame>`, then `<div className="mt-6 grid grid-cols-3 gap-3 sm:mx-auto sm:max-w-md">` with StatCard sample: Equations 42, Tables 6, Pages 12.
3. `<Section id="features" reveal>`: h2 "What survives the trip", p lead mt-3 "Built for the documents generic converters destroy.", grid mt-10 gap-5 sm:grid-cols-2 lg:grid-cols-3 with 6 FeatureCards (icon = lucide icon with className "h-5 w-5"):
   - Sigma: "Native editable equations" — "Fractions, integrals and multi-line equations arrive as real Word equations you can click into and edit — never screenshots."
   - Grid3x3: "Matrices and cases" — "Matrices, piecewise functions and aligned equations keep their structure as native Word math."
   - Table2: "Tables stay tables" — "Merged cells, multi-row headers and math inside cells reconstruct as native Word tables."
   - Images: "Figures stay in place" — "Plots, diagrams and illustrations keep their position, size and caption next to the text that references them."
   - Columns2: "Two-column papers" — "Columns and reading order survive, so journal papers read the right way in Word."
   - ListOrdered: "Headings and numbering" — "Headings, captions and equation numbers come through as real Word structure."
4. `<Section band reveal>`: h2 "How it works", ol mt-10 grid gap-5 md:grid-cols-3, each li a card (rounded-[14px] border border-line bg-card p-6 shadow-card) with a number span (font-hand text-3xl text-pen, aria-hidden) then h3 (font-display text-[1.375rem] font-bold mt-2) and p (mt-2 text-ink-2):
   1 "Drop your PDF" — "Drag in a math-heavy PDF. We check pages and size straight away."
   2 "We rebuild it" — "Equations, tables and figures are rebuilt as native Word parts."
   3 "Download .docx" — "Open it in Word or Google Docs and edit any equation."
5. `<Section id="pricing" reveal>`: h2 centered "Simple, page-based pricing", p lead centered mt-3 "Free tests the magic. Paid plans scale with your teaching, studying or publishing.", then `<div className="mt-10"><PricingCards tiers={tiers} containerClassName="max-w-[1160px]" className="gap-5 md:grid-cols-2 xl:grid-cols-4" /></div>`.
6. `<Section narrow reveal>`: h2 "Questions", `<div className="mt-8"><Faq items={FAQ} /></div>`, then a final CTA div (mt-14 text-center): h2 (text-[2rem]) "Try it on your own PDF", p (mt-2 text-ink-2) "10 pages a month are free.", primary Link "/convert" "Convert a PDF free →" (same primary classes as hero, mt-6 inline-flex).
All h2 use the h2 scale. Exactly one h1.
