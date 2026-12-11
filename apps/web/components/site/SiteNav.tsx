"use client";

import type * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Logo } from "@/components/site/Logo";
import { supabaseBrowser } from "@/lib/supabase-client";
import { cn } from "@/lib/utils";

const NAV_LINKS = [
  { label: "Convert", href: "/convert" },
  { label: "Features", href: "/features" },
  { label: "Pricing", href: "/pricing" },
  { label: "Guides", href: "/guides" },
] as const;

export function SiteNav(): React.JSX.Element {
  const pathname = usePathname();
  const [signedIn, setSignedIn] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const menuBtnRef = useRef<HTMLButtonElement>(null);
  const closeBtnRef = useRef<HTMLButtonElement>(null);
  const sheetRef = useRef<HTMLDivElement>(null);
  const wasOpenRef = useRef(false);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const { data } = await supabaseBrowser().auth.getSession();
        if (active && data.session) setSignedIn(true);
      } catch {
        // Stay signed out on error
      }
    })();
    return () => { active = false; };
  }, []);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 80);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => { setOpen(false); }, [pathname]);

  useEffect(() => {
    if (!open) {
      if (wasOpenRef.current) {
        wasOpenRef.current = false;
        menuBtnRef.current?.focus();
      }
      return;
    }
    wasOpenRef.current = true;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeBtnRef.current?.focus();

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") { setOpen(false); return; }
      if (e.key !== "Tab" || !sheetRef.current) return;
      const focusable = sheetRef.current.querySelectorAll<HTMLElement>("a[href],button:not([disabled])");
      if (focusable.length === 0) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };

    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = prevOverflow;
    };
  }, [open]);

  const actionHref = signedIn ? "/dashboard" : "/login";
  const actionLabel = signedIn ? "Dashboard" : "Sign in";

  return (
    <>
      <header
        className={cn(
          "sticky top-0 z-40 border-b transition-colors",
          scrolled ? "border-line bg-paper/92 backdrop-blur-[2px]" : "border-transparent bg-transparent"
        )}
      >
        <div className="mx-auto flex h-16 max-w-[1160px] items-center justify-between px-6 lg:px-12">
          <Link href="/" aria-label="MathPipe home" className="rounded-[10px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink">
            <Logo />
          </Link>

          <nav aria-label="Main" className="hidden items-center gap-8 lg:flex">
            {NAV_LINKS.map((item) => {
              const current = pathname?.startsWith(item.href) ?? false;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={current ? "page" : undefined}
                  className={cn(
                    "rounded-[10px] text-[0.9375rem] font-medium text-ink-2 hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ink",
                    current && "text-ink underline decoration-lime decoration-[3px] underline-offset-8"
                  )}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          <Link href={actionHref} className="hidden min-h-11 items-center rounded-[10px] border-[1.5px] border-ink px-4 text-sm font-semibold text-ink hover:bg-paper-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink lg:inline-flex">
            {actionLabel}
          </Link>

          <button
            ref={menuBtnRef}
            type="button"
            aria-expanded={open}
            aria-controls="site-menu"
            onClick={() => setOpen(true)}
            className="min-h-11 rounded-[10px] border-[1.5px] border-ink px-4 text-sm font-semibold text-ink hover:bg-paper-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink lg:hidden"
          >
            Menu
          </button>
        </div>
      </header>

      {open && (
        <div ref={sheetRef} id="site-menu" role="dialog" aria-modal="true" aria-label="Menu" className="fixed inset-0 z-50 flex flex-col bg-paper px-6">
          <div className="flex h-16 items-center justify-between">
            <Link href="/" aria-label="MathPipe home" onClick={() => setOpen(false)} className="rounded-[10px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink">
              <Logo />
            </Link>
            <button ref={closeBtnRef} type="button" onClick={() => setOpen(false)} className="min-h-11 rounded-[10px] px-3 text-sm font-semibold text-ink hover:bg-paper-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink">
              Close
            </button>
          </div>
          <nav aria-label="Mobile" className="mt-4 flex flex-col">
            {NAV_LINKS.map((item) => {
              const current = pathname?.startsWith(item.href) ?? false;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={current ? "page" : undefined}
                  onClick={() => setOpen(false)}
                  className="block min-h-12 border-b border-line py-3 font-display text-xl font-bold text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
                >
                  {item.label}
                </Link>
              );
            })}
            <Link href={actionHref} onClick={() => setOpen(false)} className="block min-h-12 border-b border-line py-3 font-display text-xl font-bold text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink">
              {actionLabel}
            </Link>
          </nav>
        </div>
      )}
    </>
  );
}
