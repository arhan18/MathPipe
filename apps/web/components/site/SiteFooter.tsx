import type * as React from "react";
import Link from "next/link";
import { Logo } from "@/components/site/Logo";

const FOOTER_COLUMNS = [
  {
    label: "Product",
    heading: "Product",
    links: [
      { label: "Features", href: "/features" },
      { label: "Pricing", href: "/pricing" },
      { label: "How it works", href: "/how-it-works" },
      { label: "FAQ", href: "/faq" },
    ],
  },
  {
    label: "Resources",
    heading: "Resources",
    links: [
      { label: "Blog", href: "/blog" },
      { label: "Guides", href: "/guides" },
      { label: "Compare", href: "/compare" },
      { label: "Contact", href: "/contact" },
    ],
  },
  {
    label: "Legal",
    heading: "Trust",
    links: [
      { label: "Privacy", href: "/privacy" },
      { label: "Terms", href: "/terms" },
      { label: "Security", href: "/security" },
      { label: "Refunds", href: "/refund-policy" },
    ],
  },
] as const;

export function SiteFooter(): React.JSX.Element {
  return (
    <footer className="border-t border-line bg-paper-2">
      <div className="mx-auto max-w-[1160px] px-6 py-16 lg:px-12">
        <div className="grid gap-10 md:grid-cols-[1.4fr_1fr_1fr_1fr]">
          <div>
            <Logo />
            <p className="mt-3 max-w-xs text-sm text-ink-2">
              The PDF-to-Word converter built for math and STEM. Equations stay editable.
            </p>
          </div>
          {FOOTER_COLUMNS.map((column) => (
            <nav key={column.label} aria-label={column.label}>
              <p className="text-sm font-semibold text-ink">{column.heading}</p>
              <ul className="mt-3 space-y-2 text-sm">
                {column.links.map((link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      className="inline-block min-h-6 py-0.5 text-ink-2 underline-offset-4 hover:text-ink hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>
        <div className="mt-12 border-t border-line pt-6 text-xs text-ink-3">
          © {new Date().getFullYear()} MathPipe
        </div>
      </div>
    </footer>
  );
}
