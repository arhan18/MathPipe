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

# Task: edit apps/web/lib/plans.ts — remove the four "AI verification (coming soon)" feature rows
Output exactly one file: `apps/web/lib/plans.ts`. Change NOTHING else: same imports, comments, exports, prices, order, formatting. Only delete every line that is exactly a feature object whose name is "AI verification (coming soon)".
Current file (copy it, minus those 4 lines):
```ts
import type { PricingTier } from "@/components/ui/pricing-cards";

// Draft quotas per PRD §29 + architecture §25. Quotas are config, not promises.
// Prices are display data only: checkout grants entitlements from verified
// webhooks, never from the number rendered here.

export interface RegionPrices {
  symbol: string;
  currency: string;
  locale: string;
  pro: number;
  power: number;
  business: number;
}

const DEFAULT_PRICES: RegionPrices = {
  symbol: "$",
  currency: "USD",
  locale: "en-US",
  pro: 12,
  power: 29,
  business: 99,
};

// Purchasing-power pricing. Same limits as the default tier; nothing else
// changes. Keep this list small and intentional until real sales data exists.
const REGION_PRICES: Record<string, RegionPrices> = {
  IN: { symbol: "₹", currency: "INR", locale: "en-IN", pro: 199, power: 499, business: 1499 },
};

export function pricesForCountry(country: string): RegionPrices {
  return REGION_PRICES[country.toUpperCase()] ?? DEFAULT_PRICES;
}

export function tiersForCountry(country: string): PricingTier[] {
  const prices = pricesForCountry(country);
  return [
    {
      name: "Free",
      price: 0,
      priceSymbol: prices.symbol,
      priceLocale: prices.locale,
      interval: "forever",
      description: "Try the magic on a real document.",
      features: [
        { name: "10 pages / month", included: true },
        { name: "Standard conversion", included: true },
        { name: "Native editable equations", included: true },
        { name: "AI verification (coming soon)", included: false },
        { name: "Batch conversion", included: false },
      ],
      cta: { text: "Convert free", href: "/convert" },
    },
    {
      name: "Pro",
      price: prices.pro,
      priceSymbol: prices.symbol,
      priceLocale: prices.locale,
      interval: "monthly",
      description: "For teachers, tutors and students.",
      highlight: true,
      features: [
        { name: "500 pages / month", included: true },
        { name: "AI verification (coming soon)", included: false },
        { name: "Priority processing", included: true },
        { name: "Conversion history", included: true },
        { name: "Batch conversion", included: false },
      ],
      cta: { text: "Go Pro", href: "/signup" },
    },
    {
      name: "Power",
      price: prices.power,
      priceSymbol: prices.symbol,
      priceLocale: prices.locale,
      interval: "monthly",
      description: "For heavy educators and creators.",
      features: [
        { name: "1,500 pages / month", included: true },
        { name: "AI verification (coming soon)", included: false },
        { name: "Priority processing", included: true },
        { name: "Batch conversion", included: true },
      ],
      cta: { text: "Go Power", href: "/signup" },
    },
    {
      name: "Business",
      price: prices.business,
      priceSymbol: prices.symbol,
      priceLocale: prices.locale,
      interval: "monthly",
      description: "For publishers, EdTech and teams.",
      features: [
        { name: "5,000+ pages / month", included: true },
        { name: "AI verification (coming soon)", included: false },
        { name: "Batch conversion", included: true },
        { name: "Dedicated support", included: true },
      ],
      cta: { text: "Contact sales", href: "/contact" },
    },
  ];
}
```
