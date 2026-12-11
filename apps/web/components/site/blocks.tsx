import type * as React from "react";
import { cn } from "@/lib/utils";

export function Section(p: {
  id?: string;
  band?: boolean;
  narrow?: boolean;
  className?: string;
  reveal?: boolean;
  children: React.ReactNode;
}): React.JSX.Element {
  return (
    <section
      id={p.id}
      data-reveal={p.reveal ? "" : undefined}
      className={cn("py-16 lg:py-24", p.band && "bg-paper-2", p.className)}
    >
      <div
        className={cn(
          "mx-auto px-6 lg:px-12",
          p.narrow ? "max-w-[720px]" : "max-w-[1160px]"
        )}
      >
        {p.children}
      </div>
    </section>
  );
}

export function StatCard(p: {
  label: string;
  value: string;
  sample?: boolean;
}): React.JSX.Element {
  return (
    <div className="rounded-[14px] border border-line bg-card px-5 py-4 text-center shadow-card">
      <p className="text-sm font-medium text-ink-3">
        {p.label}
        {p.sample ? <span> · Sample</span> : null}
      </p>
      <p className="mt-1 font-display text-[2rem] font-extrabold leading-none tracking-[-0.02em] text-forest">
        {p.value}
      </p>
    </div>
  );
}

export function FeatureCard(p: {
  title: string;
  body: string;
  icon: React.ReactNode;
}): React.JSX.Element {
  return (
    <article className="rounded-[14px] border border-line bg-card p-6 shadow-card">
      <span
        aria-hidden="true"
        className="inline-flex h-10 w-10 items-center justify-center rounded-[10px] bg-paper-2 text-forest"
      >
        {p.icon}
      </span>
      <h3 className="mt-4 font-display text-[1.375rem] font-bold leading-tight tracking-[-0.01em]">
        {p.title}
      </h3>
      <p className="mt-2 text-ink-2">{p.body}</p>
    </article>
  );
}

export function Faq(p: {
  items: Array<{ q: string; a: string }>;
}): React.JSX.Element {
  return (
    <div className="divide-y divide-line border-y border-line">
      {p.items.map((item, idx) => (
        <details key={`${idx}-${item.q}`} className="group">
          <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 py-4 font-display text-lg font-bold text-ink [&::-webkit-details-marker]:hidden">
            <span>{item.q}</span>
            <span aria-hidden="true" className="text-2xl text-forest">
              <span className="group-open:hidden">+</span>
              <span className="hidden group-open:inline">−</span>
            </span>
          </summary>
          <p className="pb-5 pr-8 text-ink-2">{item.a}</p>
        </details>
      ))}
    </div>
  );
}
