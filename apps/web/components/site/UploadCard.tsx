"use client";
import type * as React from "react";
import { useRef, useState } from "react";
import { Upload } from "lucide-react";
import { cn } from "@/lib/utils";

export function UploadCard(p: {
  onFiles: (files: FileList) => void;
  selectedNames: string[];
  multiple: boolean;
  disabled?: boolean;
}): React.JSX.Element {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragOver, setDragOver] = useState(false);
  const hasFiles = p.selectedNames.length > 0;

  return (
    <>
      <button
        type="button"
        disabled={p.disabled}
        aria-label={
          hasFiles ? "Change selected PDF files" : "Choose PDF files to convert"
        }
        onClick={() => {
          if (!p.disabled) inputRef.current?.click();
        }}
        onDragOver={(e) => {
          e.preventDefault();
          if (!p.disabled) setDragOver(true);
        }}
        onDragLeave={() => setDragOver(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragOver(false);
          if (!p.disabled && e.dataTransfer.files?.length) {
            p.onFiles(e.dataTransfer.files);
          }
        }}
        className={cn(
          "block w-full rounded-[14px] border-[1.5px] border-dashed bg-card px-6 py-12 text-center transition-colors min-h-[180px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest focus-visible:ring-offset-2",
          dragOver ? "border-forest bg-paper-2" : "border-line",
          p.disabled && "opacity-60 cursor-not-allowed"
        )}
      >
        <Upload className="h-6 w-6 text-forest mx-auto" aria-hidden="true" />
        <span className="mt-3 block font-display text-xl font-bold text-ink">
          {hasFiles
            ? p.selectedNames.length === 1
              ? "1 PDF ready"
              : `${p.selectedNames.length} PDFs ready`
            : "Drop a PDF or tap to choose"}
        </span>
        <span className="mt-1 block text-sm text-ink-3 break-words">
          {hasFiles
            ? p.selectedNames.join(", ")
            : "PDF files · your plan's page limit applies"}
        </span>
      </button>
      <input
        ref={inputRef}
        type="file"
        accept="application/pdf,.pdf"
        multiple={p.multiple}
        className="sr-only"
        tabIndex={-1}
        aria-hidden="true"
        onChange={(e) => {
          if (e.target.files?.length) p.onFiles(e.target.files);
          e.target.value = "";
        }}
      />
    </>
  );
}
