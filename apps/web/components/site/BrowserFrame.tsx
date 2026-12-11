import type * as React from "react";
import { cn } from "@/lib/utils";

export function BrowserFrame(props: {
  url: string;
  children: React.ReactNode;
  className?: string;
}): React.JSX.Element {
  return (
    <figure
      className={cn(
        "overflow-hidden rounded-[14px] border border-line bg-card shadow-lift",
        props.className,
      )}
    >
      <div className="flex h-11 items-center gap-3 border-b border-line px-4">
        <span className="h-2.5 w-2.5 rounded-full bg-line" aria-hidden="true" />
        <span className="h-2.5 w-2.5 rounded-full bg-line" aria-hidden="true" />
        <span className="h-2.5 w-2.5 rounded-full bg-line" aria-hidden="true" />
        <span className="max-w-[70%] truncate rounded-full bg-paper-2 px-3 py-1 font-mono text-xs text-ink-3">
          {props.url}
        </span>
      </div>
      <div>{props.children}</div>
    </figure>
  );
}
