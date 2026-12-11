import type * as React from "react";
import { cn } from "@/lib/utils";

export function Logo({ className }: { className?: string }): React.JSX.Element {
  return (
    <span className={cn("inline-flex items-center gap-2", className)}>
      <svg
        width="28"
        height="28"
        viewBox="0 0 28 28"
        aria-hidden="true"
      >
        <rect width="28" height="28" rx="8" className="fill-forest" />
        <path
          d="M19 8H9.5l5.5 6-5.5 6H19"
          fill="none"
          strokeWidth={2.6}
          strokeLinecap="round"
          strokeLinejoin="round"
          className="stroke-lime"
        />
      </svg>
      <span className="font-display font-extrabold text-[1.3125rem] tracking-[-0.02em] text-ink">
        mathpipe
      </span>
    </span>
  );
}
