import type * as React from "react";
import { cn } from "@/lib/utils";

const ARROW_CONFIG = {
  down: {
    d: "M28 2c-3 12 2 24 -2 36M19 30l7 9 8-8",
    align: "self-center",
  },
  "down-left": {
    d: "M46 2C38 14 26 24 10 36M10 24v12h13",
    align: "self-start",
  },
  "down-right": {
    d: "M10 2c8 12 20 22 36 34M46 24v12H33",
    align: "self-end",
  },
} as const;

export function HandNote(props: {
  children: React.ReactNode;
  className?: string;
  rotate?: number;
  arrow?: "down" | "down-left" | "down-right" | "none";
  decorative?: boolean;
}): React.JSX.Element {
  const {
    children,
    className,
    rotate = -4,
    arrow = "down",
    decorative = true,
  } = props;

  const arrowSpec = arrow === "none" ? null : ARROW_CONFIG[arrow];

  return (
    <span
      className={cn(
        "inline-flex flex-col items-start gap-1 font-hand text-[1.375rem] leading-[1.15] text-pen lg:text-[1.625rem]",
        className
      )}
      style={{ transform: `rotate(${rotate}deg)` }}
      aria-hidden={decorative ? "true" : undefined}
    >
      <span>{children}</span>
      {arrowSpec ? (
        <svg
          width={56}
          height={44}
          viewBox="0 0 56 44"
          fill="none"
          className={cn("stroke-pen", arrowSpec.align)}
          strokeWidth={2}
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d={arrowSpec.d} />
        </svg>
      ) : null}
    </span>
  );
}
