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
# Task: one-line fix in `apps/web/app/page.tsx`
Output the full file. Bug: at 375 px width the hero heading line "editable Word docs" (kept on one line by the highlight) is wider than the screen and causes sideways scrolling.
Fix: in the `<h1>` className change `text-[clamp(2.5rem,1.6rem+3.6vw,4rem)]` to `text-[clamp(2.125rem,1.2rem+4vw,4rem)]`. Change nothing else.
Current file:
```tsx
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

export const metadata = {
  title: { absolute: "MathPipe — Math PDF to Editable Word Converter" },
  description: "Convert math PDFs into Word documents with native, editable equations. Tables, figures and two-column layouts are kept. Free for 10 pages a month.",
  alternates: { canonical: canonical("/") },
};

export default async function HomePage() {
  const tiers = tiersForCountry(await resolveCountry());

  return (
    <>
      <SoftwareAppJsonLd />
      
      <section className="relative mx-auto max-w-[1160px] px-6 pt-12 pb-10 lg:px-12 lg:pt-20 text-left sm:text-center">
        <h1 className="text-[clamp(2.5rem,1.6rem+3.6vw,4rem)] leading-[1.04] tracking-[-0.03em] font-extrabold">
          Turn math PDFs into <br className="hidden sm:inline" />
          <Highlight>editable Word docs</Highlight>
        </h1>
        <p className="lead mt-5 sm:mx-auto max-w-[620px] text-[1.1875rem] leading-[1.55] text-ink-2">
          Equations become real Word equations you can click and change. Tables, graphs and two-column layouts survive the trip.
        </p>
        
        <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:justify-center">
          <Link href="/convert" aria-label="Choose a PDF to convert" className="inline-flex min-h-12 items-center justify-center gap-3 rounded-[10px] bg-ink px-5 font-mono text-[0.9375rem] text-pill-fg hover:bg-ink-2">
            <FileText aria-hidden className="h-4 w-4" />
            <span>choose-a-file.pdf</span>
            <Upload aria-hidden className="h-4 w-4" />
          </Link>
          <Link href="/convert" className="inline-flex min-h-12 items-center justify-center rounded-[10px] bg-forest px-6 font-semibold text-white shadow-btn hover:bg-forest-700">
            Convert a PDF free →
          </Link>
        </div>
        <p className="mt-4 text-sm font-medium text-ink-3">Free: 10 pages a month · Word equations, not images</p>

        <HandNote className="absolute right-6 top-16 hidden lg:inline-flex" rotate={6} arrow="down-left">real equations, not images</HandNote>
        <HandNote className="absolute left-8 bottom-0 hidden lg:inline-flex" rotate={-6} arrow="down-right">try it, it's real</HandNote>
      </section>

      <div className="mx-auto max-w-[1060px] px-6 lg:px-12">
        <BrowserFrame url="mathpipe.com/convert">
          <BeforeAfter />
        </BrowserFrame>
        <div className="mt-6 grid grid-cols-3 gap-3 sm:mx-auto sm:max-w-md">
          <StatCard label="Equations" value="42" />
          <StatCard label="Tables" value="6" />
          <StatCard label="Pages" value="12" />
        </div>
      </div>

      <Section id="features" reveal>
        <h2 className="text-[clamp(2rem,1.5rem+2vw,3rem)] leading-[1.08] tracking-[-0.025em] font-extrabold">What survives the trip</h2>
        <p className="lead mt-3 text-[1.1875rem] leading-[1.55] text-ink-2">Built for the documents generic converters destroy.</p>
        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          <FeatureCard title="Native editable equations" body="Fractions, integrals and multi-line equations arrive as real Word equations you can click into and edit — never screenshots." icon={<Sigma className="h-5 w-5" />} />
          <FeatureCard title="Matrices and cases" body="Matrices, piecewise functions and aligned equations keep their structure as native Word math." icon={<Grid3x3 className="h-5 w-5" />} />
          <FeatureCard title="Tables stay tables" body="Merged cells, multi-row headers and math inside cells reconstruct as native Word tables." icon={<Table2 className="h-5 w-5" />} />
          <FeatureCard title="Figures stay in place" body="Plots, diagrams and illustrations keep their position, size and caption next to the text that references them." icon={<Images className="h-5 w-5" />} />
          <FeatureCard title="Two-column papers" body="Columns and reading order survive, so journal papers read the right way in Word." icon={<Columns2 className="h-5 w-5" />} />
          <FeatureCard title="Headings and numbering" body="Headings, captions and equation numbers come through as real Word structure." icon={<ListOrdered className="h-5 w-5" />} />
        </div>
      </Section>

      <Section band reveal>
        <h2 className="text-[clamp(2rem,1.5rem+2vw,3rem)] leading-[1.08] tracking-[-0.025em] font-extrabold">How it works</h2>
        <ol className="mt-10 grid gap-5 md:grid-cols-3">
          <li className="rounded-[14px] border border-line bg-card p-6 shadow-card">
            <span className="font-hand text-3xl text-pen" aria-hidden>1</span>
            <h3 className="font-display text-[1.375rem] font-bold mt-2">Drop your PDF</h3>
            <p className="mt-2 text-ink-2">Drag in a math-heavy PDF. We check pages and size straight away.</p>
          </li>
          <li className="rounded-[14px] border border-line bg-card p-6 shadow-card">
            <span className="font-hand text-3xl text-pen" aria-hidden>2</span>
            <h3 className="font-display text-[1.375rem] font-bold mt-2">We rebuild it</h3>
            <p className="mt-2 text-ink-2">Equations, tables and figures are rebuilt as native Word parts.</p>
          </li>
          <li className="rounded-[14px] border border-line bg-card p-6 shadow-card">
            <span className="font-hand text-3xl text-pen" aria-hidden>3</span>
            <h3 className="font-display text-[1.375rem] font-bold mt-2">Download .docx</h3>
            <p className="mt-2 text-ink-2">Open it in Word or Google Docs and edit any equation.</p>
          </li>
        </ol>
      </Section>

      <Section id="pricing" reveal>
        <h2 className="text-center text-[clamp(2rem,1.5rem+2vw,3rem)] leading-[1.08] tracking-[-0.025em] font-extrabold">Simple, page-based pricing</h2>
        <p className="lead text-center mt-3 text-[1.1875rem] leading-[1.55] text-ink-2">Free tests the magic. Paid plans scale with your teaching, studying or publishing.</p>
        <div className="mt-10">
          <PricingCards tiers={tiers} containerClassName="max-w-[1160px]" className="gap-5 md:grid-cols-2 xl:grid-cols-4" />
        </div>
      </Section>

      <Section narrow reveal>
        <h2 className="text-[clamp(2rem,1.5rem+2vw,3rem)] leading-[1.08] tracking-[-0.025em] font-extrabold">Questions</h2>
        <div className="mt-8">
          <Faq items={FAQ} />
        </div>
        <div className="mt-14 text-center">
          <h2 className="text-[2rem] leading-[1.08] tracking-[-0.025em] font-extrabold">Try it on your own PDF</h2>
          <p className="mt-2 text-ink-2">10 pages a month are free.</p>
          <Link href="/convert" className="mt-6 inline-flex min-h-12 items-center justify-center rounded-[10px] bg-forest px-6 font-semibold text-white shadow-btn hover:bg-forest-700">
            Convert a PDF free →
          </Link>
        </div>
      </Section>
    </>
  );
}
```
