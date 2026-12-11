"use client";
import Link from "next/link";
import { Suspense } from "react";
import { Button } from "@/components/ui/button";
import { UploadCard } from "@/components/site/UploadCard";
import { JobProgress } from "@/components/site/JobProgress";
import { HandNote } from "@/components/site/HandNote";
import { useConvert, type Mode } from "@/hooks/use-convert";
import { cn } from "@/lib/utils";

const MODES: readonly Mode[] = ["standard", "verified"];

export default function ConvertPage() {
  return (
    <Suspense>
      <ConvertInner />
    </Suspense>
  );
}

function ConvertInner() {
  const c = useConvert();

  return (
    <div className="mx-auto max-w-[720px] px-6 py-12 lg:py-16">
      <h1 className="font-display text-[clamp(2rem,1.5rem+2vw,3rem)] leading-[1.08] tracking-[-0.025em] font-extrabold text-ink">
        Convert a PDF to Word
      </h1>
      <p className="mt-3 text-[1.1875rem] text-ink-2">
        Best for math, physics, engineering and STEM PDFs. Free plan: 10 pages a month.
      </p>

      <div className="relative mt-8">
        <HandNote
          className="absolute -right-4 -top-10 hidden lg:inline-flex"
          rotate={5}
          arrow="down-left"
        >
          drop it here
        </HandNote>

        {c.phase === "pick" ? (
          <>
            <UploadCard
              onFiles={c.pick}
              selectedNames={c.files.map((f) => f.name)}
              multiple={true}
              disabled={c.batchBusy}
            />

            {c.files.length > 1 && (
              <p className="mt-3 text-sm text-ink-3">
                {c.batchEnabled
                  ? "Each file becomes its own job. Watch all of them in History."
                  : `Your ${c.planId} plan converts one PDF at a time. Only the first file will be converted.`}
              </p>
            )}

            {c.error && (
              <p
                role="alert"
                className="mt-4 rounded-[10px] border border-danger/30 bg-card p-4 text-sm text-danger"
              >
                {c.error}
              </p>
            )}

            {c.files.length > 0 && (
              <div className="mt-6 rounded-[14px] border border-line bg-card p-6 shadow-card">
                <fieldset>
                  <legend className="text-sm font-semibold text-ink">
                    Conversion mode
                  </legend>
                  <div className="mt-3 grid gap-3 sm:grid-cols-2">
                    {MODES.map((m) => {
                      const disabled = m === "verified";
                      return (
                        <label
                          key={m}
                          className={cn(
                            "relative flex min-h-11 flex-col rounded-[10px] border p-4 text-sm focus-within:ring-2 focus-within:ring-forest focus-within:ring-offset-2",
                            disabled
                              ? "cursor-not-allowed border-line opacity-60"
                              : "cursor-pointer",
                            !disabled &&
                              (c.mode === m
                                ? "border-forest bg-paper-2"
                                : "border-line hover:border-ink-3")
                          )}
                        >
                          <input
                            type="radio"
                            name="mode"
                            value={m}
                            checked={c.mode === m}
                            disabled={disabled}
                            onChange={() => c.setMode(m)}
                            className="sr-only"
                          />
                          <span className="font-semibold text-ink">
                            {m === "standard" ? "Standard" : "Verified"}
                          </span>
                          <span className="text-ink-3">
                            {m === "standard"
                              ? "Fast conversion with native Word equations."
                              : "Coming soon — AI check and repair is not live yet."}
                          </span>
                        </label>
                      );
                    })}
                  </div>
                </fieldset>

                <label className="mt-5 block">
                  <span className="text-sm font-semibold text-ink">Pages</span>
                  <span className="font-normal text-ink-3">
                    {" (optional, e.g. 1–10 or 2, 5, 8–12)"}
                  </span>
                  <input
                    type="text"
                    value={c.pageRange}
                    onChange={(e) => c.setPageRange(e.target.value)}
                    placeholder="Entire document"
                    inputMode="text"
                    className="mt-2 w-full min-h-11 rounded-[10px] border border-line bg-paper px-4 text-base text-ink outline-none focus:border-forest focus:ring-2 focus:ring-forest/30"
                  />
                </label>

                <div className="mt-6 flex flex-wrap gap-3">
                  <Button
                    type="button"
                    size="lg"
                    onClick={c.start}
                    disabled={c.batchBusy}
                  >
                    {c.batchBusy
                      ? "Uploading batch…"
                      : c.files.length > 1 && c.batchEnabled
                        ? `Convert ${c.files.length} PDFs`
                        : "Convert to Word"}
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    size="lg"
                    onClick={c.clearFiles}
                  >
                    Clear
                  </Button>
                </div>
              </div>
            )}

            <p className="mt-8 text-sm text-ink-3">
              Need more pages?{" "}
              <Link
                href="/pricing"
                className="font-semibold text-forest underline underline-offset-4"
              >
                Compare plans
              </Link>
            </p>
          </>
        ) : (
          <>
            <JobProgress
              phase={c.phase as "uploading" | "working" | "done" | "failed"}
              stage={c.stage}
              uploadPercent={c.uploadPct}
              error={c.error}
              onRetry={c.retry}
              onDownload={() => {
                void c.download();
              }}
              downloading={c.downloading}
            />
            {c.phase === "done" && c.error && (
              <p
                role="alert"
                className="mt-4 rounded-[10px] border border-danger/30 bg-card p-4 text-sm text-danger"
              >
                {c.error}
              </p>
            )}
          </>
        )}
      </div>
    </div>
  );
}
