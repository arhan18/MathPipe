import type { ReactNode } from "react";

export function Section({
  children,
  band = false,
}: {
  children: ReactNode;
  band?: boolean;
}) {
  return (
    <section className={`py-16 lg:py-24 ${band ? "bg-[#F5F7FA]" : ""}`.trim()}>
      {children}
    </section>
  );
}

export function StatCard({
  value,
  label,
}: {
  value: ReactNode;
  label: ReactNode;
}) {
  return (
    <div className="rounded-2xl border border-[#E5E7EB] bg-white px-5 py-4 text-center shadow-[0_2px_10px_rgba(15,23,42,0.04)]">
      <div className="text-[#2663EB]">{value}</div>
      <div className="text-sm text-[#4B5563]">{label}</div>
    </div>
  );
}

export function FeatureCard({
  icon,
  title,
  description,
}: {
  icon: ReactNode;
  title: ReactNode;
  description: ReactNode;
}) {
  return (
    <div className="rounded-2xl border border-[#E5E7EB] bg-white p-6 shadow-[0_4px_16px_rgba(15,23,42,0.04)]">
      <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-[#EFF6FF] text-[#2663EB]">
        {icon}
      </span>
      <h3 className="mt-4 text-lg font-semibold text-[#111827]">{title}</h3>
      <p className="mt-2 text-sm leading-relaxed text-[#4B5563]">{description}</p>
    </div>
  );
}

export function Faq({
  items,
}: {
  items: { q: string; a: string }[];
}) {
  return (
    <div className="space-y-3">
      {items.map((item, index) => (
        <details
          key={index}
          className="group rounded-2xl border border-[#E5E7EB] bg-white px-6 py-4 shadow-[0_2px_8px_rgba(15,23,42,0.03)]"
        >
          <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-[1rem] font-semibold text-[#111827] [&::-webkit-details-marker]:hidden">
            {item.q}
            <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#F3F4F6] text-sm font-medium text-[#4B5563] group-open:hidden">
              +
            </span>
            <span className="hidden h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#2663EB] text-sm font-medium text-white group-open:inline-flex">
              ×
            </span>
          </summary>
          <p className="pt-3 pr-8 text-sm leading-relaxed text-[#4B5563]">{item.a}</p>
        </details>
      ))}
    </div>
  );
}
