import Link from "next/link";
import { Check, FileText } from "lucide-react";
import { BrowserFrame } from "@/components/site/BrowserFrame";
import { BeforeAfter } from "@/components/site/MathSpecimen";
import { Faq } from "@/components/site/blocks";
import { PricingCards } from "@/components/ui/pricing-cards";
import { tiersForCountry } from "@/lib/plans";
import { resolveCountry } from "@/lib/region";
import { SoftwareAppJsonLd } from "@/components/seo-landing";
import { canonical } from "@/lib/seo";
import { FAQ } from "@/lib/faq";

export const metadata = {
  title: "MathPipe — Convert math PDFs to editable Word",
  description:
    "Equations become real Word equations you can click and edit. Tables, graphs and two-column layouts survive the trip.",
  alternates: { canonical: canonical("/") },
};

export default async function HomePage() {
  const country = await resolveCountry();
  const tiers = tiersForCountry(country);
  const starterPrice = country === "IN" ? "₹99" : "$2";

  return (
    <main>
      <SoftwareAppJsonLd />

      {/* 1. Sky Hero */}
      <section className="sky-hero-bg relative overflow-hidden pt-12 pb-16 lg:pt-20 lg:pb-24">
        <div className="mx-auto max-w-[1160px] px-6">
          <h1 className="font-display text-[clamp(2.5rem,5.5vw,4.5rem)] font-extrabold leading-[1.03] tracking-[-0.04em] text-[#111827] text-center">
            Convert math PDFs to{" "}
            <em className="font-serif italic font-normal text-[#1D4ED8]">
              editable
            </em>{" "}
            Word.
          </h1>
          <p className="mx-auto mt-5 max-w-[620px] text-center text-[1.0625rem] leading-relaxed text-[#4B5563]">
            Equations become real Word equations you can click and edit. Tables,
            graphs and two-column layouts survive the trip.
          </p>
          <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Link
              href="/convert"
              className="btn-minmin-blue inline-flex h-12 items-center justify-center rounded-full px-7 text-[0.9375rem] font-semibold text-white"
            >
              Convert a PDF free →
            </Link>
            <a
              href="/sample-mathpipe-output.docx"
              download
              className="inline-flex h-12 items-center justify-center gap-2 rounded-full border border-[#E5E7EB] bg-white px-6 text-[0.9375rem] font-semibold text-[#111827] shadow-xs hover:bg-[#F9FAFB]"
            >
              <FileText aria-hidden className="h-4 w-4" />
              <span>Download sample .docx</span>
            </a>
          </div>
          <div className="mx-auto mt-12 max-w-[1040px] px-4 sm:px-6">
            <BrowserFrame url="mathpipe.arhanahmad.com/convert">
              <BeforeAfter />
            </BrowserFrame>
          </div>
        </div>
      </section>

      {/* 2. Compatibility Strip */}
      <section className="py-10 bg-white border-b border-[#E5E7EB]">
        <div className="mx-auto max-w-[1160px] px-6 flex flex-wrap items-center justify-center gap-x-10 gap-y-4 text-[0.9375rem] font-medium text-[#4B5563]">
          <span>Microsoft Word</span>
          <span>Google Docs</span>
          <span>LaTeX / arXiv</span>
          <span>JEE &amp; NEET</span>
          <span>CBSE &amp; ICSE</span>
          <span>Research Papers</span>
        </div>
      </section>

      {/* 3. Cobalt Shift Band */}
      <div className="mx-auto max-w-[1160px] px-4 py-12 sm:px-6 lg:px-8">
        <div className="cobalt-shift-bg rounded-[28px] px-6 py-14 text-white sm:px-12 lg:py-20">
          <h2 className="font-display text-[clamp(1.75rem,3.5vw,2.75rem)] font-bold leading-[1.12] tracking-[-0.03em] text-white max-w-3xl">
            Generic converters turn your equations into{" "}
            <em className="font-serif italic font-normal text-[#93C5FD]">
              blurry screenshots
            </em>
            .
          </h2>
          <div className="mt-10 grid grid-cols-2 gap-4 lg:grid-cols-4">
            <div className="rounded-2xl border border-white/15 bg-white/10 p-6">
              <div className="font-mono tabular-nums text-4xl font-bold text-white">
                88/88
              </div>
              <div className="mt-2 text-[0.9375rem] text-white/80">
                Native OMML equations
              </div>
            </div>
            <div className="rounded-2xl border border-white/15 bg-white/10 p-6">
              <div className="font-mono tabular-nums text-4xl font-bold text-white">
                0
              </div>
              <div className="mt-2 text-[0.9375rem] text-white/80">
                Screenshot fallbacks
              </div>
            </div>
            <div className="rounded-2xl border border-white/15 bg-white/10 p-6">
              <div className="font-mono tabular-nums text-4xl font-bold text-white">
                24h
              </div>
              <div className="mt-2 text-[0.9375rem] text-white/80">
                Auto-delete privacy
              </div>
            </div>
            <div className="rounded-2xl border border-white/15 bg-white/10 p-6">
              <div className="font-mono tabular-nums text-4xl font-bold text-white">
                {starterPrice}
              </div>
              <div className="mt-2 text-[0.9375rem] text-white/80">
                Single PDF pack
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 4. 3-Step How It Works */}
      <section className="mx-auto max-w-[1160px] px-6 py-16 lg:px-12">
        <h2 className="font-display text-center text-[clamp(2rem,3.5vw,3rem)] font-bold tracking-[-0.03em] text-[#111827]">
          One drop to start.{" "}
          <em className="font-serif italic font-normal text-[#2663EB]">
            Editable
          </em>{" "}
          in seconds.
        </h2>
        <div className="mt-10 grid gap-6 md:grid-cols-3">
          <div className="rounded-2xl border border-[#E5E7EB] bg-white p-7 shadow-xs">
            <div className="font-mono tabular-nums text-sm font-bold text-[#2663EB]">
              01
            </div>
            <h3 className="mt-3 font-display text-xl font-bold text-[#111827]">
              Drop your PDF
            </h3>
            <p className="mt-2 text-[0.9375rem] text-[#4B5563]">
              Drag in any math PDF — scanned, typed, or two-column. We detect
              equations, tables and graphs automatically.
            </p>
          </div>
          <div className="rounded-2xl border border-[#E5E7EB] bg-white p-7 shadow-xs">
            <div className="font-mono tabular-nums text-sm font-bold text-[#2663EB]">
              02
            </div>
            <h3 className="mt-3 font-display text-xl font-bold text-[#111827]">
              We rebuild native OMML
            </h3>
            <p className="mt-2 text-[0.9375rem] text-[#4B5563]">
              Equations become real Word equations (OMML), not images. Tables,
              layouts and graphs are rebuilt as native objects.
            </p>
          </div>
          <div className="rounded-2xl border border-[#E5E7EB] bg-white p-7 shadow-xs">
            <div className="font-mono tabular-nums text-sm font-bold text-[#2663EB]">
              03
            </div>
            <h3 className="mt-3 font-display text-xl font-bold text-[#111827]">
              Download .docx
            </h3>
            <p className="mt-2 text-[0.9375rem] text-[#4B5563]">
              Open in Word or Google Docs and edit every equation, table and
              graph directly.
            </p>
          </div>
        </div>
      </section>

      {/* 5. Warm Peach Bento */}
      <section id="features" className="warm-bento-bg py-20 lg:py-28">
        <div className="mx-auto max-w-[1160px] px-6 lg:px-12">
          <h2 className="font-display text-center text-[clamp(2rem,3.5vw,3rem)] font-bold tracking-[-0.03em] text-[#111827]">
            <span className="text-[#9CA3AF]">More than OCR.</span> Built for{" "}
            <em className="font-serif italic font-normal">real math.</em>
          </h2>
          <div className="mt-12 grid gap-5 md:grid-cols-3">
            <div className="rounded-[20px] border border-[#E5E7EB]/80 bg-white p-7 shadow-xs">
              <h3 className="font-display text-lg font-bold text-[#111827]">
                Native OMML equations
              </h3>
              <p className="mt-2 text-[0.9375rem] text-[#4B5563]">
                Click, edit, resize. No screenshots, no images, no re-typing.
              </p>
            </div>
            <div className="rounded-[20px] border border-[#E5E7EB]/80 bg-white p-7 shadow-xs">
              <h3 className="font-display text-lg font-bold text-[#111827]">
                Tables &amp; graphs survive
              </h3>
              <p className="mt-2 text-[0.9375rem] text-[#4B5563]">
                Multi-column layouts, graphs and tables rebuild as native
                objects.
              </p>
            </div>
            <div className="rounded-[20px] border border-[#E5E7EB]/80 bg-white p-7 shadow-xs">
              <h3 className="font-display text-lg font-bold text-[#111827]">
                Two-column layouts
              </h3>
              <p className="mt-2 text-[0.9375rem] text-[#4B5563]">
                Research-paper layouts preserved with correct reading order.
              </p>
            </div>
            <div className="rounded-[20px] border border-[#E5E7EB]/80 bg-white p-7 shadow-xs">
              <h3 className="font-display text-lg font-bold text-[#111827]">
                Auto-delete privacy
              </h3>
              <p className="mt-2 text-[0.9375rem] text-[#4B5563]">
                Files are deleted within 24 hours. Nothing is stored or trained
                on.
              </p>
            </div>
            <div className="rounded-[20px] border border-[#E5E7EB]/80 bg-white p-7 shadow-xs md:col-span-2">
              <h3 className="font-display text-lg font-bold text-[#111827]">
                Works with JEE, NEET, CBSE, ICSE
              </h3>
              <p className="mt-2 text-[0.9375rem] text-[#4B5563]">
                Built for Indian exam papers and research documents alike.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 6. Sky Pricing */}
      <section id="pricing" className="sky-pricing-bg py-20 lg:py-28">
        <div className="mx-auto max-w-[1160px] px-6 lg:px-12">
          <h2 className="font-display text-center text-[clamp(2rem,3.5vw,3rem)] font-bold tracking-[-0.03em] text-[#111827]">
            Convert for free. Scale when you{" "}
            <em className="font-serif italic font-normal text-[#2663EB]">
              need.
            </em>
          </h2>
          <div className="mt-12 px-4 sm:px-6">
            <PricingCards
              tiers={tiers}
              className="md:grid-cols-2 lg:grid-cols-4"
            />
          </div>
        </div>
      </section>

      {/* 7. 2-Column FAQ */}
      <section className="mx-auto max-w-[1160px] px-6 py-20 lg:px-12">
        <div className="grid gap-10 lg:grid-cols-[0.85fr_1.4fr]">
          <div>
            <h2 className="font-display text-[clamp(2rem,3.5vw,3rem)] font-bold tracking-[-0.03em] text-[#111827]">
              Questions,{" "}
              <em className="font-serif italic font-normal text-[#2663EB]">
                answered.
              </em>
            </h2>
            <p className="mt-3 text-[1rem] text-[#4B5563]">
              Everything you need to know about native Word equations and
              privacy.
            </p>
          </div>
          <div>
            <Faq items={FAQ} />
          </div>
        </div>
      </section>

      {/* 8. Pre-Footer Sky CTA */}
      <section className="sky-hero-bg py-20 lg:py-24">
        <div className="mx-auto max-w-[1160px] px-6 lg:px-12 grid gap-10 lg:grid-cols-2 items-center">
          <div>
            <h2 className="font-display text-[clamp(2rem,3.5vw,3rem)] font-bold tracking-[-0.03em] text-[#111827]">
              Get MathPipe. Edit equations in{" "}
              <em className="font-serif italic font-normal text-[#1D4ED8]">
                Word.
              </em>
            </h2>
            <ul className="mt-6 space-y-3">
              <li className="flex items-start gap-3 text-[1rem] text-[#4B5563]">
                <Check className="mt-0.5 h-5 w-5 text-[#2663EB]" />
                Native OMML equations you can click and edit
              </li>
              <li className="flex items-start gap-3 text-[1rem] text-[#4B5563]">
                <Check className="mt-0.5 h-5 w-5 text-[#2663EB]" />
                Tables, graphs and two-column layouts preserved
              </li>
              <li className="flex items-start gap-3 text-[1rem] text-[#4B5563]">
                <Check className="mt-0.5 h-5 w-5 text-[#2663EB]" />
                Free to start, no card required
              </li>
            </ul>
          </div>
          <div className="rounded-[24px] bg-white p-8 shadow-[0_24px_60px_-20px_rgba(15,23,42,0.12)]">
            <p className="font-display text-xl font-bold text-[#111827]">
              Free to start. No card.
            </p>
            <p className="mt-2 text-[0.9375rem] text-[#4B5563]">
              10 pages a month free, with native OMML equations.
            </p>
            <div className="mt-6 flex flex-col gap-3">
              <Link
                href="/convert"
                className="btn-minmin-blue inline-flex h-12 items-center justify-center rounded-full px-7 text-[0.9375rem] font-semibold text-white"
              >
                Convert a PDF free →
              </Link>
              <a
                href="/sample-mathpipe-output.docx"
                download
                className="inline-flex h-12 items-center justify-center gap-2 rounded-full border border-[#E5E7EB] bg-white px-6 text-[0.9375rem] font-semibold text-[#111827] shadow-xs hover:bg-[#F9FAFB]"
              >
                <FileText aria-hidden className="h-4 w-4" />
                <span>Download sample .docx</span>
              </a>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
