
# Task: write apps/web/hooks/use-convert.ts (logic hook lifted from the convert page)
Output exactly one file: `apps/web/hooks/use-convert.ts`. Starts with "use client". No JSX. Under 200 lines.

Imports exactly:
```ts
"use client";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { useJobStatus } from "@/hooks/use-job-status";
```
`useJobStatus(jobId: string | null)` returns `{ snapshot, terminal }` where snapshot is `{ id, state: string, stage: string, sequence, errorCode: string | null, ... } | null` and terminal is boolean (true for states completed, completed_with_warnings, failed, cancelled, expired).

Exports:
```ts
export type Mode = "standard" | "verified";
export type Phase = "pick" | "uploading" | "working" | "done" | "failed";
export function useConvert(): {
  files: File[]; pick: (list: FileList | undefined) => void; clearFiles: () => void;
  mode: Mode; setMode: (m: Mode) => void; pageRange: string; setPageRange: (v: string) => void;
  planId: string; batchEnabled: boolean; batchBusy: boolean;
  phase: Phase; stage: string | null; uploadPct: number | null; error: string | null;
  start: () => void; retry: () => void; download: () => Promise<void>; downloading: boolean;
}
```

Helpers (module level, copy exactly):
```ts
const JOB_ID_RE = /^[A-Za-z0-9_-]{1,64}$/;
function isPdfFile(f: File): boolean {
  return f.type === "application/pdf" || f.name.toLowerCase().endsWith(".pdf");
}
function parseJson(text: string): any {
  try { return JSON.parse(text); } catch { return null; }
}
function safeUrl(u: unknown): string | null {
  return typeof u === "string" && (u.startsWith("https://") || (u.startsWith("/") && !u.startsWith("//"))) ? u : null;
}
function uploadOnce(file: File, formBase: FormData, onProgress: ((p: number | null) => void) | null,
  onDone: (body: any, status: number) => void, onError: (msg: string) => void) {
  const form = new FormData();
  formBase.forEach((v, k) => form.append(k, v as string));
  form.append("file", file);
  const xhr = new XMLHttpRequest();
  xhr.open("POST", "/api/v1/uploads");
  xhr.upload.onprogress = (e) => { if (e.lengthComputable) onProgress?.(Math.round((e.loaded / e.total) * 100)); };
  xhr.onload = () => onDone(parseJson(xhr.responseText), xhr.status);
  xhr.onerror = () => onError("Network error during upload. Please retry.");
  xhr.send(form);
}
```

State: files (File[]), error, mode ("standard"), pageRange (""), phase ("pick"), uploadPct, jobId, downloading, quotas ({ planId: string } | null), batchBusy.

Effects and functions — keep this behaviour exactly:
1. Quotas: on mount fetch "/api/v1/plans/quotas"; `r.ok ? r.json() : null`; setQuotas(j?.quotas ?? null); catch → null; cancel with an `active` flag.
2. Resume: when searchParams changes, `const resume = searchParams.get("job")`; if resume && JOB_ID_RE.test(resume) && !jobId → setJobId(resume), setPhase("working"). If resume is present but fails the regex → setError("That job link is not valid.").
3. `const { snapshot, terminal } = useJobStatus(phase === "working" || phase === "done" ? jobId : null);`
4. NEW (fix): useEffect on [terminal, snapshot?.state, phase]: if terminal && phase === "working": if state is "completed" or "completed_with_warnings" → setPhase("done"); else (failed/cancelled/expired) → setPhase("failed") and setError(state === "expired" ? "This job expired. Please convert the PDF again." : state === "cancelled" ? "This job was cancelled." : `Conversion failed${snapshot?.errorCode ? ` (${snapshot.errorCode})` : ""}. Please try again.`). Never call setPhase during render.
5. planId = quotas?.planId ?? "free"; batchEnabled = planId === "business" && files.length > 1.
6. pick(list): setError(null); arr = list ? Array.from(list) : []; if empty return; valid = arr.filter(isPdfFile); if none: setFiles([]), setError("Choose files ending in .pdf."), return; setFiles(valid).
7. clearFiles(): setFiles([]); setError(null).
8. baseForm(): FormData with "mode", "pageRange" (only if trimmed non-empty), "idempotencyKey" = crypto.randomUUID().
9. start(): identical to the original: if no files return; setError(null); setUploadPct(0); setPhase("uploading"); done: string[] = []; uploadOnce(files[0], baseForm(), setUploadPct, onDone, onError) where onDone(body, status): setUploadPct(null); if status === 401 → router.push("/login?next=/convert"); setPhase("pick"); return. If status >= 400 || !body?.job → setError(body?.error?.message ?? `Upload failed (${status}) for ${files[0].name}. Please retry.`); setPhase("pick"); return. const id = String(body.job.id); if !JOB_ID_RE.test(id) → setError("Unexpected response from the server. Please retry."); setPhase("pick"); return. done.push(id). If files.length === 1 → setJobId(id); setPhase("working"); router.replace(`/convert?job=${encodeURIComponent(id)}`); return. Otherwise batch: setBatchBusy(true); files.slice(1).forEach(f => uploadOnce(f, baseForm(), null, (b, s) => { if (s < 400 && b?.job && JOB_ID_RE.test(String(b.job.id))) done.push(String(b.job.id)); }, () => undefined)); setTimeout 30000: setBatchBusy(false); setFiles([]); if done.length > 0 → router.replace(`/convert?job=${encodeURIComponent(done[0])}`) else setError("Batch upload finished. Watch each job in History."), setPhase("pick"). onError(msg): setUploadPct(null); setError(msg); setPhase("pick").
10. retry(): setError(null); setJobId(null); setUploadPct(null); setPhase("pick"); router.replace("/convert").
11. download(): if !jobId || downloading return; setDownloading(true); setError(null); try { const res = await fetch(`/api/v1/jobs/${encodeURIComponent(jobId)}/download`, { credentials: "same-origin" }); const body = await res.json().catch(() => null); const url = safeUrl(body?.url); if (!res.ok || !url) { setError(body?.error?.message ?? "Download is not ready yet."); return; } window.location.href = url; } finally { setDownloading(false); }
Return: stage = snapshot?.state ?? null, plus all fields listed in the signature.
