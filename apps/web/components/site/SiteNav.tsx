"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Logo } from "@/components/site/Logo";
import { supabaseBrowser } from "@/lib/supabase-client";
import { cn } from "@/lib/utils";

const NAV_LINKS = [
  { label: "Convert", href: "/convert" },
  { label: "Features", href: "/features" },
  { label: "Pricing", href: "/pricing" },
  { label: "Guides", href: "/guides" },
];

export function SiteNav() {
  const pathname = usePathname();
  const router = useRouter();
  const [signedIn, setSignedIn] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const mobileRef = useRef<HTMLDivElement>(null);
  const menuButtonRef = useRef<HTMLButtonElement>(null);

  const actionHref = signedIn ? "/dashboard" : "/login";
  const actionLabel = signedIn ? "Dashboard" : "Sign in";

  useEffect(() => {
    const active = true;
    supabaseBrowser()
      .auth.getSession()
      .then(({ data }) => {
        if (active && data.session) setSignedIn(true);
      });
    const { data: { subscription } } = supabaseBrowser().auth.onAuthStateChange((event, session) => {
      if (!active) return;
      setSignedIn(Boolean(session));
      if (event === "PASSWORD_RECOVERY") router.push("/reset-password");
    });
    return () => {
      subscription.unsubscribe();
    };
  }, []);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!mobileOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setMobileOpen(false);
        menuButtonRef.current?.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [mobileOpen]);

  useEffect(() => {
    if (!mobileOpen || !mobileRef.current) return;
    const container = mobileRef.current;
    const focusable = container.querySelectorAll<HTMLElement>(
      'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])'
    );
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    first?.focus();
    const onTab = (e: KeyboardEvent) => {
      if (e.key !== "Tab") return;
      if (e.shiftKey) {
        if (document.activeElement === first) {
          e.preventDefault();
          last?.focus();
        }
      } else {
        if (document.activeElement === last) {
          e.preventDefault();
          first?.focus();
        }
      }
    };
    document.addEventListener("keydown", onTab);
    return () => document.removeEventListener("keydown", onTab);
  }, [mobileOpen]);

  return (
    <header
      className={cn(
        "sticky top-0 z-50 w-full transition-colors duration-200",
        scrolled
          ? "border-b border-black/5 bg-white/85 backdrop-blur-md"
          : "border-b border-transparent bg-transparent"
      )}
    >
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link href="/" className="flex items-center">
          <Logo />
        </Link>

        <nav className="hidden lg:flex items-center gap-6">
          {NAV_LINKS.map((link) => {
            const active = pathname === link.href || pathname.startsWith(link.href + "/");
            return (
              <Link
                key={link.href}
                href={link.href}
                className={cn(
                  "text-sm font-medium text-[#111827]/75 transition-colors hover:text-[#111827]",
                  active && "text-[#111827] font-semibold"
                )}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        <div className="hidden lg:flex items-center gap-4">
          <Link
            href={actionHref}
            className="text-sm font-medium text-[#111827]/80 hover:text-[#111827]"
          >
            {actionLabel}
          </Link>
          <Link
            href="/convert"
            className="inline-flex h-9 items-center rounded-full bg-[#111827] px-4 text-sm font-semibold text-white transition-colors hover:bg-[#1F2937]"
          >
            Convert free →
          </Link>
        </div>

        <button
          ref={menuButtonRef}
          type="button"
          onClick={() => setMobileOpen((v) => !v)}
          className="h-9 rounded-full border border-[#E5E7EB] bg-white/90 px-4 text-sm font-semibold text-[#111827] shadow-xs hover:bg-white lg:hidden"
          aria-expanded={mobileOpen}
          aria-label="Open menu"
        >
          Menu
        </button>
      </div>

      {mobileOpen && (
        <div
          ref={mobileRef}
          className="lg:hidden border-t border-black/5 bg-white/95 backdrop-blur-md"
        >
          <div className="mx-auto max-w-7xl px-4 py-4 flex flex-col gap-2 sm:px-6">
            {NAV_LINKS.map((link) => {
              const active = pathname === link.href || pathname.startsWith(link.href + "/");
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileOpen(false)}
                  className={cn(
                    "rounded-lg px-3 py-2 text-sm font-medium text-[#111827]/75 transition-colors hover:bg-black/5 hover:text-[#111827]",
                    active && "text-[#111827] font-semibold"
                  )}
                >
                  {link.label}
                </Link>
              );
            })}
            <Link
              href={actionHref}
              onClick={() => setMobileOpen(false)}
              className="rounded-lg px-3 py-2 text-sm font-medium text-[#111827]/80 hover:text-[#111827]"
            >
              {actionLabel}
            </Link>
            <Link
              href="/convert"
              onClick={() => setMobileOpen(false)}
              className="mt-2 inline-flex h-9 items-center justify-center rounded-full bg-[#111827] px-4 text-sm font-semibold text-white transition-colors hover:bg-[#1F2937]"
            >
              Convert free →
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
