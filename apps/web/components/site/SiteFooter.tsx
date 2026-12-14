import Link from "next/link";

import { Logo } from "@/components/site/Logo";

const columns = [
  {
    title: "Product",
    links: [
      { label: "Features", href: "/features" },
      { label: "Pricing", href: "/pricing" },
      { label: "How it works", href: "/how-it-works" },
      { label: "FAQ", href: "/faq" },
    ],
  },
  {
    title: "Resources",
    links: [
      { label: "Blog", href: "/blog" },
      { label: "Guides", href: "/guides" },
      { label: "Convert", href: "/convert" },
      { label: "Contact", href: "/contact" },
    ],
  },
  {
    title: "Policies",
    links: [
      { label: "Privacy", href: "/privacy" },
      { label: "Terms", href: "/terms" },
      { label: "Security", href: "/security" },
      { label: "Refunds", href: "/refund-policy" },
    ],
  },
  {
    title: "Compare",
    links: [
      { label: "Compare", href: "/compare" },
      { label: "Math PDF to Word", href: "/math-pdf-to-word" },
      { label: "Physics PDF to Word", href: "/physics-pdf-to-word" },
      { label: "Calculus PDF to Word", href: "/calculus-pdf-to-word" },
    ],
  },
];

export function SiteFooter(): React.JSX.Element {
  return (
    <footer className="px-4 pb-6 pt-8 sm:px-6 lg:px-8">
      <div className="footer-aurora-bg mx-auto max-w-[1240px] overflow-hidden rounded-[28px] border border-[#E5E7EB]/80 px-6 pt-10 pb-8 lg:px-12">
        <div className="flex flex-col justify-between gap-4 border-b border-[#E5E7EB]/80 pb-8 sm:flex-row sm:items-center">
          <div className="flex items-center gap-3">
            <Logo />
            <span className="text-sm text-[#6B7280]">Editable math in Word.</span>
          </div>
        </div>

        <div className="mt-10 grid grid-cols-2 gap-8 md:grid-cols-4">
          {columns.map((column, index) => (
            <div
              key={column.title}
              className={
                index > 0
                  ? "md:border-l md:border-[#E5E7EB]/70 md:pl-6"
                  : undefined
              }
            >
              <h3 className="text-sm font-semibold text-[#111827]">{column.title}</h3>
              <ul className="mt-4 space-y-2">
                {column.links.map((link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      className="text-sm text-[#6B7280] transition-colors hover:text-[#111827]"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-12 text-center">
          <p
            aria-hidden="true"
            className="select-none font-display text-[clamp(3.75rem,15vw,12rem)] font-extrabold leading-[0.88] tracking-[-0.045em] text-[#111827]"
          >
            MathPipe
          </p>
        </div>

        <p className="mt-6 text-center text-xs text-[#6B7280]">
          © {new Date().getFullYear()} MathPipe. Built for real math.
        </p>
      </div>
    </footer>
  );
}
