import type { PricingTier } from "@/components/ui/pricing-cards";

export interface RegionPrices {
  symbol: string;
  currency: string;
  locale: string;
  single: number;
  pro: number;
  power: number;
  business: number;
}

const DEFAULT_PRICES: RegionPrices = {
  symbol: "$",
  currency: "USD",
  locale: "en-US",
  single: 2,
  pro: 5,
  power: 12,
  business: 49,
};

const REGION_PRICES: Record<string, RegionPrices> = {
  IN: {
    symbol: "₹",
    currency: "INR",
    locale: "en-IN",
    single: 99,
    pro: 199,
    power: 499,
    business: 1499,
  },
};

export function pricesForCountry(country: string): RegionPrices {
  return REGION_PRICES[country.toUpperCase()] ?? DEFAULT_PRICES;
}

export function tiersForCountry(country: string): PricingTier[] {
  const prices = pricesForCountry(country);
  return [
    {
      name: "Free",
      planId: "free",
      price: 0,
      priceSymbol: prices.symbol,
      priceLocale: prices.locale,
      interval: "forever",
      description: "10 pages / month, no card",
      features: [
        { name: "Native Word OMML equations", included: true },
        { name: "Auto-deleted in 24 hours", included: true },
      ],
      cta: { text: "Convert free", href: "/convert" },
    },
    {
      name: "Single PDF Pack",
      planId: "single",
      price: prices.single,
      priceSymbol: prices.symbol,
      priceLocale: prices.locale,
      interval: "one-time",
      description: "1 PDF up to 50 pages",
      features: [
        { name: "No subscription", included: true },
        { name: "Native OMML + tables + figures", included: true },
      ],
      cta: { text: "Buy Single Pack" },
    },
    {
      name: "Pro",
      planId: "pro",
      price: prices.pro,
      priceSymbol: prices.symbol,
      priceLocale: prices.locale,
      interval: "monthly",
      description: "400 pages / month",
      highlight: true,
      features: [
        { name: "100 AI verification credits / month", included: true },
        { name: "Priority processing & history", included: true },
      ],
      cta: { text: "Go Pro" },
    },
    {
      name: "Power",
      planId: "power",
      price: prices.power,
      priceSymbol: prices.symbol,
      priceLocale: prices.locale,
      interval: "monthly",
      description: "1,500 pages / month",
      features: [
        { name: "300 AI verification credits / month", included: true },
        { name: "Batch conversion", included: true },
      ],
      cta: { text: "Go Power" },
    },
  ];
}
