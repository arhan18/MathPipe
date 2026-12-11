import { PricingCards } from "@/components/ui/pricing-cards";
import { Highlight } from "@/components/site/Highlight";
import { tiersForCountry } from "@/lib/plans";
import { resolveCountry } from "@/lib/region";
import { canonical } from "@/lib/seo";

export const metadata = {
  title: "Pricing — Math PDF to Word Plans",
  description:
    "Page-based plans for converting math PDFs to editable Word. Start free with 10 pages a month, then pick Pro, Power or Business as you grow.",
  alternates: { canonical: canonical("/pricing") },
};

export default async function PricingPage() {
  const tiers = tiersForCountry(await resolveCountry());

  return (
    <section className="mx-auto max-w-[1160px] px-6 pt-12 pb-20 lg:px-12 lg:pt-16">
      <div className="text-center">
        <h1 className="font-display text-[clamp(2.5rem,1.6rem+3.6vw,4rem)] font-extrabold leading-[1.04] tracking-[-0.03em] text-ink">
          Simple, <Highlight>page-based</Highlight> pricing
        </h1>
        <p className="mt-4 mx-auto max-w-[620px] text-[1.1875rem] leading-[1.55] text-ink-2">
          Free tests the magic. Paid plans scale with your teaching, studying or publishing. Prices lock at checkout.
        </p>
      </div>
      <div className="mt-12">
        <PricingCards tiers={tiers} className="gap-5 md:grid-cols-2 xl:grid-cols-4" />
      </div>
      <p className="mt-8 text-center text-sm text-ink-3">
        Prices shown in your local currency where available. Taxes may apply at checkout.
      </p>
    </section>
  );
}
