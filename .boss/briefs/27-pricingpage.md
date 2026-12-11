
# Task: rewrite apps/web/app/pricing/page.tsx
Output exactly one file: `apps/web/app/pricing/page.tsx`. Async server component. Under 50 lines.
Imports exactly:
```ts
import { PricingCards } from "@/components/ui/pricing-cards";
import { Highlight } from "@/components/site/Highlight";
import { tiersForCountry } from "@/lib/plans";
import { resolveCountry } from "@/lib/region";
import { canonical } from "@/lib/seo";
```
metadata:
```ts
export const metadata = {
  title: "Pricing — Math PDF to Word Plans",
  description: "Page-based plans for converting math PDFs to editable Word. Start free with 10 pages a month, then pick Pro, Power or Business as you grow.",
  alternates: { canonical: canonical("/pricing") },
};
```
Page: `const tiers = tiersForCountry(await resolveCountry());`
- section mx-auto max-w-[1160px] px-6 pt-12 pb-20 lg:px-12 lg:pt-16
- div text-center: h1 (font-display text-[clamp(2.5rem,1.6rem+3.6vw,4rem)] font-extrabold leading-[1.04] tracking-[-0.03em] text-ink) `Simple, <Highlight>page-based</Highlight> pricing`; p mt-4 mx-auto max-w-[620px] text-[1.1875rem] leading-[1.55] text-ink-2: "Free tests the magic. Paid plans scale with your teaching, studying or publishing. Prices lock at checkout."
- div mt-12: `<PricingCards tiers={tiers} className="gap-5 md:grid-cols-2 xl:grid-cols-4" />`
- p mt-8 text-center text-sm text-ink-3: "Prices shown in your local currency where available. Taxes may apply at checkout."
