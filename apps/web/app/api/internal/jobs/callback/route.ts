import type { JobState, ErrorCode } from "@mathpipe/jobs";
import { getJobStore } from "@/lib/api";
import { getD1, newId } from "@/lib/d1";
import { insertArtifact } from "@/lib/repo";
import { outputKey, DOCX_TYPE } from "@/lib/dispatch";
import { settleQuota, refundQuota } from "@/lib/quotas";
import { getStorageAsync } from "@/lib/storage";

export const dynamic = "force-dynamic";

async function verify(raw: string, sig: string | null, secret: string): Promise<boolean> {
  if (!sig || !secret) return false;
  const encoder = new TextEncoder();
  const key = await crypto.subtle.importKey(
    "raw",
    encoder.encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const signature = new Uint8Array(await crypto.subtle.sign("HMAC", key, encoder.encode(raw)));
  let hex = "";
  for (const byte of signature) {
    hex += byte.toString(16).padStart(2, "0");
  }
  if (hex.length !== sig.length) return false;
  let diff = 0;
  for (let i = 0; i < hex.length; i++) {
    diff |= hex.charCodeAt(i) ^ sig.charCodeAt(i);
  }
  return diff === 0;
}

const PATH: JobState[] = ["queued", "analyzing", "processing", "reconstructing", "finalizing"];

async function walkTo(
  store: Awaited<ReturnType<typeof getJobStore>>,
  jobId: string,
  target: JobState,
): Promise<JobState> {
  const job = await store.get(jobId);
  if (!job) return "failed";
  const start = PATH.indexOf(job.state);
  if (start === -1) return job.state;
  const end = PATH.indexOf(target);
  if (end === -1) return job.state;

  let reached = job.state;
  for (let i = start + 1; i <= end; i++) {
    const next = PATH[i];
    if (!next) break;
    const moved = await store.transition(jobId, next);
    if (!moved) break;
    reached = moved.state;
  }
  return reached;
}

async function cleanupSource(jobId: string, sourceFileId: string) {
  await (await getStorageAsync()).delete(sourceFileId).catch(() => {});
  const db = await getD1();
  if (db) {
    await db.prepare("UPDATE conversion_artifacts SET deleted_at = ? WHERE job_id = ? AND kind = 'source' AND deleted_at IS NULL").bind(new Date().toISOString(), jobId).run().catch(() => {});
  }
}

export async function POST(req: Request): Promise<Response> {
  const raw = await req.text();
  const secret = process.env.CALLBACK_SECRET ?? "";
  if (!(await verify(raw, req.headers.get("x-mathpipe-signature"), secret))) {
    return Response.json({ ok: false }, { status: 403 });
  }

  let body: unknown;
  try {
    body = JSON.parse(raw);
  } catch {
    return Response.json({ ok: false }, { status: 400 });
  }

  if (typeof body !== "object" || body === null) {
    return Response.json({ ok: false }, { status: 400 });
  }

  const payload = body as Record<string, unknown>;
  const jobId = payload.job_id;
  if (typeof jobId !== "string" || jobId.length === 0) {
    return Response.json({ ok: false }, { status: 400 });
  }

  const state = typeof payload.state === "string" ? payload.state : "";
  const pages = payload.pages;
  const equationFallbacks = payload.equation_fallbacks;
  const errorCodeValue = typeof payload.error_code === "string" ? payload.error_code : undefined;

  const store = await getJobStore();
  const job = await store.get(jobId);
  if (!job) {
    return Response.json({ ok: false }, { status: 404 });
  }

  if (state === "processing") {
    await walkTo(store, job.id, "processing");
    return Response.json({ ok: true });
  }

  if (state === "completed" || state === "completed_with_warnings") {
    const reached = await walkTo(store, job.id, "finalizing");
    if (reached !== "finalizing") {
      return Response.json({ ok: true, ignored: true });
    }

    const done = await store.transition(
      job.id,
      state === "completed" ? "completed" : "completed_with_warnings",
      { warningCount: Number(equationFallbacks) || 0 },
    );
    if (!done) {
      return Response.json({ ok: true, ignored: true });
    }

    const actualPages = Math.max(0, Math.floor(Number(pages) || 0));
    await settleQuota({ jobId: job.id, actualPages });

    const db = await getD1();
    if (db) {
      await insertArtifact({
        jobId: job.id,
        userId: job.userId,
        kind: "output",
        storageKey: outputKey(job.userId, job.id),
        contentType: DOCX_TYPE,
      });
      const eventKind = job.mode === "verified" ? "verification_page_consumed" : "conversion_page_consumed";
      await db
        .prepare(
          `INSERT INTO usage_events (id, user_id, kind, quantity, job_id, created_at) VALUES (?, ?, ?, ?, ?, ?)`,
        )
        .bind(
          newId(),
          job.userId,
          eventKind,
          actualPages,
          job.id,
          new Date().toISOString(),
        )
        .run();
    }

    await cleanupSource(job.id, job.sourceFileId);

    return Response.json({ ok: true });
  }

  if (state === "failed") {
    const errorCode: ErrorCode =
      errorCodeValue === "file_too_large" ? "FILE_TOO_LARGE" : "PROCESSING_FAILED";
    await store.transition(job.id, "failed", { errorCode, retryable: false });
    await refundQuota({ jobId: job.id });
    await cleanupSource(job.id, job.sourceFileId);
    return Response.json({ ok: true });
  }

  return Response.json({ ok: false }, { status: 400 });
}
