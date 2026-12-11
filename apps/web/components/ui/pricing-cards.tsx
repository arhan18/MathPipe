"use client";
import * as React from "react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { CheckIcon, Cross2Icon, ArrowRightIcon } from "@radix-ui/react-icons";

export interface PricingFeature {
  name: string;
  highlight?: boolean;
  included: boolean;
}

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
  cta?: {
    text: string;
    href?: string;
    onClick?: () => void;
  };
}

export interface PricingCardsProps extends React.HTMLAttributes<HTMLDivElement> {
  tiers: PricingTier[];
  containerClassName?: string;
  cardClassName?: string;
  sectionClassName?: string;
}

export function PricingCards({
  tiers,
  className,
  containerClassName,
  cardClassName,
  sectionClassName,
  ...props
}: PricingCardsProps) {
  return (
    <div className={cn("w-full", sectionClassName)}>
      <div className={cn("mx-auto w-full max-w-[1160px]", containerClassName)} {...props}>
        <div className={cn("grid grid-cols-1 gap-5 md:grid-cols-2", className)}>
          {tiers.map((tier) => {
            const formattedPrice = `${tier.priceSymbol ?? "$"}${tier.price.toLocaleString(
              tier.priceLocale ?? "en-US"
            )}`;
            const intervalLabel =
              tier.interval === "monthly"
                ? "/ month"
                : tier.interval === "forever"
                  ? "forever"
                  : tier.interval || "one-time";
            const visibleFeatures = tier.features.filter(
              (f) => !/coming soon/i.test(f.name)
            );
            const buttonVariant = tier.highlight ? "default" : "outline";

            return (
              <article
                key={tier.name}
                className={cn(
                  "relative flex flex-col rounded-[14px] border bg-card p-7 shadow-card",
                  tier.highlight ? "border-2 border-forest" : "border-line",
                  cardClassName
                )}
              >
                {tier.highlight && (
                  <span className="absolute -top-3 left-6 rounded-full bg-lime px-3 py-1 text-xs font-semibold text-ink">
                    Most popular
                  </span>
                )}

                <h3 className="font-display text-[1.375rem] font-bold text-ink">
                  {tier.name}
                </h3>

                <div className="mt-3 flex items-baseline gap-1.5">
                  <span className="font-display text-[2.5rem] font-extrabold leading-none tracking-[-0.02em] text-ink">
                    {formattedPrice}
                  </span>
                  <span className="text-sm text-ink-3">{intervalLabel}</span>
                </div>

                <p className="mt-3 border-b border-line pb-5 text-sm text-ink-2">
                  {tier.description}
                </p>

                <ul className="mt-5 flex-1 space-y-3">
                  {visibleFeatures.map((feature) => (
                    <li key={feature.name} className="flex items-start gap-3 text-sm">
                      <span className="mt-0.5" aria-hidden="true">
                        {feature.included ? (
                          <CheckIcon className="h-4 w-4 text-forest" />
                        ) : (
                          <Cross2Icon className="h-4 w-4 text-ink-3" />
                        )}
                      </span>
                      <span
                        className={
                          feature.included
                            ? "text-ink"
                            : "text-ink-3 line-through decoration-ink-3/40"
                        }
                      >
                        {feature.name}
                        {!feature.included && (
                          <span className="sr-only"> (not included)</span>
                        )}
                      </span>
                    </li>
                  ))}
                </ul>

                {tier.cta && (
                  <div className="mt-7">
                    {tier.cta.href ? (
                      <Button asChild size="lg" variant={buttonVariant} className="w-full">
                        <a href={tier.cta.href}>
                          {tier.cta.text}
                          <ArrowRightIcon aria-hidden="true" className="h-4 w-4" />
                        </a>
                      </Button>
                    ) : (
                      <Button
                        type="button"
                        size="lg"
                        variant={buttonVariant}
                        className="w-full"
                        onClick={tier.cta.onClick}
                      >
                        {tier.cta.text}
                        <ArrowRightIcon aria-hidden="true" className="h-4 w-4" />
                      </Button>
                    )}
                  </div>
                )}
              </article>
            );
          })}
        </div>
      </div>
    </div>
  );
}
