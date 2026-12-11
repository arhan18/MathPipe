"use client";
import type * as React from "react";
import { Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const STEPS = ["Upload", "Analyse", "Convert", "Download"] as const;

export function JobProgress(p: {
  phase: "uploading" | "working" | "done" | "failed";
  stage: string | null;
  uploadPercent: number | null;
  error: string | null;
  onRetry: () => void;
  onDownload: () => void;
  downloading: boolean;
}): React.JSX.Element {
  const index =
    p.phase === "uploading"
      ? 0
      : p.phase === "done"
        ? 3
        : p.stage !== null && p.stage !== "queued" && p.stage !== "analyzing"
          ? 2
          : 1;

  return (
    <div className="rounded-[14px] border border-line bg-card p-6 shadow-card">
      <ol className="flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-2">
        {STEPS.map((label, i) => {
          const isComplete = i < index || p.phase === "done";
          const isCurrent = i === index && p.phase !== "done";
          return (
            <li
              key={label}
              aria-current={isCurrent ? "step" : undefined}
              className="flex items-center gap-2 text-sm font-semibold"
            >
              <span
                className={cn(
                  "inline-flex h-7 w-7 items-center justify-center rounded-full text-xs",
                  isComplete && "bg-forest text-white",
                  isCurrent &&
                    (p.phase === "failed"
                      ? "border-2 border-danger text-danger"
                      : "border-2 border-forest text-forest"),
                  !isComplete && !isCurrent && "border border-line text-ink-3"
                )}
              >
                {isComplete ? <Check className="h-4 w-4" aria-hidden="true" /> : i + 1}
              </span>
              <span className={cn(isComplete || isCurrent ? "text-ink" : "text-ink-3")}>
                {label}
              </span>
              {i < STEPS.length - 1 && (
                <span className="hidden h-px w-8 bg-line sm:block" aria-hidden="true" />
              )}
            </li>
          );
        })}
      </ol>

      <div className="mt-5" aria-live="polite">
        {p.phase === "uploading" && (
          <div>
            <p className="font-medium text-ink">Uploading…</p>
            {p.uploadPercent !== null && (
              <>
                <div className="mt-2 h-2 w-full rounded-full bg-paper-2">
                  <div
                    className="h-full rounded-full bg-forest"
                    style={{ width: `${p.uploadPercent}%` }}
                  />
                </div>
                <span className="sr-only">{p.uploadPercent}%</span>
              </>
            )}
          </div>
        )}

        {p.phase === "working" && (
          <div>
            <p className="font-medium text-ink">
              Working on it
              <span className="font-mono text-ink-3">{` — ${p.stage ?? "queued"}`}</span>
            </p>
            <p className="mt-1 text-sm text-ink-3">
              You can close this tab. The job keeps running and appears in your History.
            </p>
          </div>
        )}

        {p.phase === "done" && (
          <div>
            <p className="font-display text-xl font-bold text-ok">Your Word document is ready.</p>
            <div className="mt-4 flex flex-wrap gap-3">
              <Button size="lg" onClick={p.onDownload} disabled={p.downloading}>
                {p.downloading ? "Preparing…" : "Download .docx"}
              </Button>
              <Button variant="outline" size="lg" onClick={p.onRetry}>
                Convert another PDF
              </Button>
            </div>
          </div>
        )}

        {p.phase === "failed" && (
          <div>
            <p role="alert" className="font-medium text-danger">
              {p.error ?? "Conversion failed. Please try again."}
            </p>
            <Button variant="outline" size="lg" className="mt-4" onClick={p.onRetry}>
              Try again
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
