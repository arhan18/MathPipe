
# Task: rewrite apps/web/components/ui/pricing-cards.tsx (restyle, keep API)
Output exactly one file: `apps/web/components/ui/pricing-cards.tsx`. Starts with "use client". Under 130 lines.
Tokens: paper, paper-2, card, ink, ink-2, ink-3, line, forest, forest-700, lime. Fonts font-display, font-sans. shadow-card, shadow-btn. Cards rounded-[14px].
Imports exactly:
```ts
"use client";
import * as React from "react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { CheckIcon, Cross2Icon, ArrowRightIcon } from "@radix-ui/react-icons";
```
Keep these exported types EXACTLY (other files import them):
```ts
export interface PricingFeature { name: string; highlight?: boolean; included: boolean; }
export interface PricingTier {
  name: string;
  price: number;
  /** Display symbol for the price, e.g. "$" or "₹". Defaults to "$". */
  priceSymbol?: string;
  /** BCP-47 locale for grouping digits, e.g. "en-IN". Defaults to "en-US". */
  priceLocale?: string;
  interval?: string;
  description: string;
  features: PricingFeature[];
  highlight?: boolean;
  cta?: { text: string; href?: string; onClick?: () => void; };
}
export interface PricingCardsProps extends React.HTMLAttributes<HTMLDivElement> {
  tiers: PricingTier[];
  containerClassName?: string;
  cardClassName?: string;
  sectionClassName?: string;
}
export function PricingCards({ tiers, className, containerClassName, cardClassName, sectionClassName, ...props }: PricingCardsProps)
```
`Button` props: variant "default" | "outline" | ..., size "default" | "lg" | ..., asChild?: boolean.

Markup:
- `<div className={cn("w-full", sectionClassName)}>` → inner `<div className={cn("mx-auto w-full max-w-[1160px]", containerClassName)} {...props}>` → grid `<div className={cn("grid grid-cols-1 gap-5 md:grid-cols-2", className)}>`.
- Each tier: `<article>` cn("relative flex flex-col rounded-[14px] border bg-card p-7 shadow-card", tier.highlight ? "border-2 border-forest" : "border-line", cardClassName).
  - If highlight: badge span absolute -top-3 left-6 rounded-full bg-lime px-3 py-1 text-xs font-semibold text-ink: "Most popular".
  - h3 font-display text-[1.375rem] font-bold text-ink = tier.name.
  - Price row mt-3 flex items-baseline gap-1.5: span font-display text-[2.5rem] font-extrabold leading-none tracking-[-0.02em] text-ink = `${tier.priceSymbol ?? "$"}${tier.price.toLocaleString(tier.priceLocale ?? "en-US")}`; span text-sm text-ink-3 = tier.interval === "monthly" ? "/ month" : tier.interval === "forever" ? "forever" : (tier.interval || "one-time").
  - p mt-3 pb-5 border-b border-line text-sm text-ink-2 = description.
  - ul mt-5 flex-1 space-y-3: features.filter((f) => !/coming soon/i.test(f.name)) each li flex items-start gap-3 text-sm: icon span mt-0.5 (included: CheckIcon h-4 w-4 text-forest; not: Cross2Icon h-4 w-4 text-ink-3) with aria-hidden, text span (included ? text-ink : text-ink-3 line-through decoration-ink-3/40) plus sr-only " (not included)" when not included.
  - CTA mt-7: if href → `<Button asChild size="lg" variant={tier.highlight ? "default" : "outline"} className="w-full"><a href={tier.cta.href}>{tier.cta.text}<ArrowRightIcon aria-hidden className="h-4 w-4" /></a></Button>`; else `<Button size="lg" variant={...} className="w-full" onClick={tier.cta.onClick}>` same content.
