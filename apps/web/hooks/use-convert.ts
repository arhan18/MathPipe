"use client";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { useJobStatus } from "@/hooks/use-job-status";
import { supabaseBrowser } from "@/lib/supabase-client";

export type Mode = "standard" | "verified";
export type Phase = "pick" | "uploading" | "working" | "done" | "failed";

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

export function useConvert(): {
  files: File[]; pick: (list: FileList | undefined) => void; clearFiles: () => void;
  mode: Mode; setMode: (m: Mode) => void; pageRange: string; setPageRange: (v: string) => void;
  planId: string; batchEnabled: boolean; batchBusy: boolean;
  phase: Phase; stage: string | null; uploadPct: number | null; error: string | null;
  start: () => void; retry: () => void; download: () => Promise<void>; downloading: boolean;
} {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [files, setFiles] = useState<File[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [mode, setMode] = useState<Mode>("standard");
  const [pageRange, setPageRange] = useState("");
  const [phase, setPhase] = useState<Phase>("pick");
  const [uploadPct, setUploadPct] = useState<number | null>(null);
  const [jobId, setJobId] = useState<string | null>(null);
  const [downloading, setDownloading] = useState(false);
  const [quotas, setQuotas] = useState<{ planId: string } | null>(null);
  const [batchBusy, setBatchBusy] = useState(false);

  useEffect(() => {
    let active = true;
    (async () => {
      if (process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) {
        const { data } = await supabaseBrowser().auth.getSession();
        if (!data.session) return;
      }
      fetch("/api/v1/plans/quotas")
        .then((r) => (r.ok ? r.json() : null))
        .then((j) => { if (active) setQuotas(j?.quotas ?? null); })
        .catch(() => { if (active) setQuotas(null); });
    })();
    return () => { active = false; };
  }, []);

  useEffect(() => {
    const resume = searchParams.get("job");
    if (resume && JOB_ID_RE.test(resume) && !jobId) {
      setJobId(resume);
      setPhase("working");
    } else if (resume && !JOB_ID_RE.test(resume)) {
      setError("That job link is not valid.");
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams]);

  const { snapshot, terminal } = useJobStatus(phase === "working" || phase === "done" ? jobId : null);

  useEffect(() => {
    if (!terminal || phase !== "working") return;
    const state = snapshot?.state;
    if (state === "completed" || state === "completed_with_warnings") {
      setPhase("done");
    } else {
      setPhase("failed");
      setError(
        state === "expired"
          ? "This job expired. Please convert the PDF again."
          : state === "cancelled"
            ? "This job was cancelled."
            : `Conversion failed${snapshot?.errorCode ? ` (${snapshot.errorCode})` : ""}. Please try again.`
      );
    }
  }, [terminal, snapshot?.state, snapshot?.errorCode, phase]);

  const planId = quotas?.planId ?? "free";
  const batchEnabled = planId === "business" && files.length > 1;

  function pick(list: FileList | undefined) {
    setError(null);
    const arr = list ? Array.from(list) : [];
    if (arr.length === 0) return;
    const valid = arr.filter(isPdfFile);
    if (valid.length === 0) {
      setFiles([]);
      setError("Choose files ending in .pdf.");
      return;
    }
    setFiles(valid);
  }

  function clearFiles() {
    setFiles([]);
    setError(null);
  }

  function baseForm(): FormData {
    const form = new FormData();
    form.append("mode", mode);
    if (pageRange.trim()) form.append("pageRange", pageRange.trim());
    form.append("idempotencyKey", crypto.randomUUID());
    return form;
  }

  function start() {
    if (files.length === 0) return;
    setError(null);
    setUploadPct(0);
    setPhase("uploading");
    const done: string[] = [];
    const onError = (msg: string) => { setUploadPct(null); setError(msg); setPhase("pick"); };
    const onDone = (body: any, status: number) => {
      setUploadPct(null);
      if (status === 401) { router.push("/login?next=/convert"); setPhase("pick"); return; }
      if (status >= 400 || !body?.job) {
        setError(body?.error?.message ?? `Upload failed (${status}) for ${files[0].name}. Please retry.`);
        setPhase("pick");
        return;
      }
      const id = String(body.job.id);
      if (!JOB_ID_RE.test(id)) {
        setError("Unexpected response from the server. Please retry.");
        setPhase("pick");
        return;
      }
      done.push(id);
      if (files.length === 1) {
        setJobId(id);
        setPhase("working");
        router.replace(`/convert?job=${encodeURIComponent(id)}`);
        return;
      }
      setBatchBusy(true);
      files.slice(1).forEach((f) =>
        uploadOnce(f, baseForm(), null, (b, s) => {
          if (s < 400 && b?.job && JOB_ID_RE.test(String(b.job.id))) done.push(String(b.job.id));
        }, () => undefined)
      );
      setTimeout(() => {
        setBatchBusy(false);
        setFiles([]);
        if (done.length > 0) router.replace(`/convert?job=${encodeURIComponent(done[0])}`);
        else { setError("Batch upload finished. Watch each job in History."); setPhase("pick"); }
      }, 30000);
    };
    uploadOnce(files[0], baseForm(), setUploadPct, onDone, onError);
  }

  function retry() {
    setError(null);
    setJobId(null);
    setUploadPct(null);
    setPhase("pick");
    router.replace("/convert");
  }

  async function download() {
    if (!jobId || downloading) return;
    setDownloading(true);
    setError(null);
    try {
      const res = await fetch(`/api/v1/jobs/${encodeURIComponent(jobId)}/download`, { credentials: "same-origin" });
      const body = await res.json().catch(() => null);
      const url = safeUrl(body?.url);
      if (!res.ok || !url) { setError(body?.error?.message ?? "Download is not ready yet."); return; }
      window.location.href = url;
    } finally {
      setDownloading(false);
    }
  }

  return {
    files, pick, clearFiles, mode, setMode, pageRange, setPageRange,
    planId, batchEnabled, batchBusy, phase, stage: snapshot?.state ?? null,
    uploadPct, error, start, retry, download, downloading,
  };
}
