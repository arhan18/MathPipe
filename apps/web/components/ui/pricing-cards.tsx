"use client";

import * as React from "react";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { supabaseBrowser } from "@/lib/supabase-client";

export interface PricingFeature {
  name: string;
  highlight?: boolean;
  included: boolean;
}

export interface PricingTier {
  name: string;
  price: number;
  priceSymbol?: string;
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
  planId?: "free" | "single" | "pro" | "power";
}

export interface PricingCardsProps extends React.HTMLAttributes<HTMLDivElement> {
  tiers: PricingTier[];
  containerClassName?: string;
  cardClassName?: string;
  sectionClassName?: string;
}

function CheckIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2.5}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M20 6 9 17l-5-5" />
    </svg>
  );
}

export function PricingCards({
  tiers,
  containerClassName,
  cardClassName,
  sectionClassName,
  className,
  ...props
}: PricingCardsProps) {
  const router = useRouter();
  const [busyPlan, setBusyPlan] = useState<string | null>(null);
  const [checkoutError, setCheckoutError] = useState<string | null>(null);

  async function handleBuy(planId: string) {
    setBusyPlan(planId);
    setCheckoutError(null);
    try {
      const { data } = await supabaseBrowser().auth.getSession();
      if (!data.session) {
        router.push(`/login?next=${encodeURIComponent(`/pricing?checkout=${planId}`)}`);
        return;
      }

      const res = await fetch("/api/v1/billing/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ plan: planId }),
      });

      if (res.status === 401) {
        router.push(`/login?next=${encodeURIComponent(`/pricing?checkout=${planId}`)}`);
        return;
      }

      const body = await res.json().catch(() => null);
      if (res.ok && body?.checkoutUrl) {
        window.location.href = body.checkoutUrl;
        return;
      }

      setCheckoutError(body?.error?.message ?? "Could not start checkout. Please try again.");
    } finally {
      setBusyPlan(null);
    }
  }

  return (
    <div
      className={cn(
        "mx-auto w-full max-w-[1160px] rounded-[24px] border border-white/90 bg-white/95 shadow-[0_24px_60px_-20px_rgba(15,23,42,0.12)] backdrop-blur",
        containerClassName,
        sectionClassName
      )}
      {...props}
    >
      {checkoutError && (
        <p
          role="alert"
          className="mb-4 rounded-xl border border-[#FECACA] bg-[#FEF2F2] px-4 py-3 text-sm text-[#B91C1C]"
        >
          {checkoutError}
        </p>
      )}
      <div
        className={cn(
          "grid grid-cols-1 divide-y divide-[#E5E7EB] md:grid-cols-2 md:divide-x md:divide-y-0",
          className
        )}
      >
        {tiers.map((tier) => {
          const formattedPrice = `${tier.priceSymbol ?? "$"}${tier.price.toLocaleString(
            tier.priceLocale ?? "en-US"
          )}`;

          return (
            <article
              key={tier.name}
              className={cn(
                "relative flex flex-col p-7",
                tier.highlight && "bg-[#FFFBF7]/60",
                cardClassName
              )}
            >
              <h3 className="text-lg font-semibold text-[#111827]">{tier.name}</h3>
              <p className="mt-1 text-sm text-[#6B7280]">{tier.description}</p>

              <div className="mt-5 flex items-baseline gap-1.5">
                <span className="text-[2.5rem] font-bold leading-none tracking-[-0.03em] text-[#111827]">
                  {formattedPrice}
                </span>
                {tier.interval ? (
                  <span className="text-sm text-[#6B7280]">{tier.interval}</span>
                ) : null}
              </div>

              <div className="mt-5 border-t border-[#E5E7EB] pt-5" />

              <ul className="flex-1 space-y-2.5 text-sm text-[#374151]">
                {tier.features
                  .filter((feature) => !/coming soon/i.test(feature.name))
                  .map((feature, index) => (
                    <li key={index} className="flex items-start gap-2">
                      <CheckIcon className="h-4 w-4 shrink-0 text-[#4B5563]" />
                      <span>{feature.name}</span>
                    </li>
                  ))}
              </ul>

              <div className="mt-7">
                {tier.highlight ? (
                  <span className="mb-2 inline-block self-center rounded-full bg-[#111827] px-3 py-0.5 text-[11px] font-semibold text-white">
                    Most popular
                  </span>
                ) : null}

                {tier.planId && tier.planId !== "free" ? (
                  <Button
                    type="button"
                    onClick={() => void handleBuy(tier.planId!)}
                    disabled={busyPlan === tier.planId}
                    className={cn(
                      "w-full rounded-full py-2.5 text-sm font-semibold",
                      tier.highlight
                        ? "bg-[#111827] text-white hover:bg-[#1F2937]"
                        : "border border-[#E5E7EB] bg-white text-[#111827] shadow-xs hover:bg-[#F9FAFB]"
                    )}
                  >
                    {busyPlan === tier.planId ? "Opening checkout…" : (tier.cta?.text ?? "Continue")}
                  </Button>
                ) : tier.cta ? (
                  tier.cta.href ? (
                    <a
                      href={tier.cta.href}
                      onClick={tier.cta.onClick}
                      className={cn(
                        "block w-full rounded-full py-2.5 text-center text-sm font-semibold",
                        tier.highlight
                          ? "bg-[#111827] text-white hover:bg-[#1F2937]"
                          : "border border-[#E5E7EB] bg-white text-[#111827] shadow-xs hover:bg-[#F9FAFB]"
                      )}
                    >
                      {tier.cta.text}
                    </a>
                  ) : (
                    <button
                      type="button"
                      onClick={tier.cta.onClick}
                      className={cn(
                        "w-full rounded-full py-2.5 text-sm font-semibold",
                        tier.highlight
                          ? "bg-[#111827] text-white hover:bg-[#1F2937]"
                          : "border border-[#E5E7EB] bg-white text-[#111827] shadow-xs hover:bg-[#F9FAFB]"
                      )}
                    >
                      {tier.cta.text}
                    </button>
                  )
                ) : null}
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
