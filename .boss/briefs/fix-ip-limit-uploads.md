# Task: Update apps/web/app/api/v1/uploads/route.ts

Output path: `apps/web/app/api/v1/uploads/route.ts`

Apply these exact changes to `apps/web/app/api/v1/uploads/route.ts` while preserving all other imports and logic verbatim:

1. Remove the early `if (quotas.planId === "free") { const ipLimit = await checkDailyFreeIpLimit(req); ... }` block at lines 71-74.
2. Move it to RIGHT AFTER `if (!quota.ok) return apiError(quota.code, quota.message, requestId);` (before `const jobId = randomUUID();`):
```ts
  let rollbackIpLimit: (() => Promise<void>) | null = null;
  if (quotas.planId === "free") {
    const ipLimit = await checkDailyFreeIpLimit(req, 5, auth.user.email);
    if (!ipLimit.ok) return ipLimit.response;
    rollbackIpLimit = ipLimit.rollback;
  }
```
3. Ensure `rollbackIpLimit` is called on EVERY failure or non-created path after that point:
- Wrap `ensureProfileD1` + `reserveQuota` in `try/catch`: on catch, call `await rollbackIpLimit?.().catch(() => {});` and return `apiError("INTERNAL", "Could not start upload. Please retry.", requestId)`.
- In the R2 `r2Cap` full branch and `storage.put` catch branch, call `await rollbackIpLimit?.().catch(() => {});` alongside `await refundQuota({ jobId }).catch(() => {});`.
- In the `if ("created" in createdRes && !createdRes.created)` idempotent-duplicate branch, call `await rollbackIpLimit?.().catch(() => {});` alongside `await refundQuota({ jobId }).catch(() => {});`.
- Wrap `store.create`, `insertArtifact`, `store.transition`, and `dispatchConversion` in `try/catch` so if any throws, `await refundQuota({ jobId }).catch(() => {});` and `await rollbackIpLimit?.().catch(() => {});` both run before returning `apiError("INTERNAL", "Could not queue conversion. Please retry.", requestId)`.

Current verbatim `apps/web/app/api/v1/uploads/route.ts`:
```ts
import { randomUUID } from "node:crypto";
import { API_VERSION, newRequestId } from "@mathpipe/shared";
import { toSnapshot } from "@mathpipe/jobs";
import { startRequest, logEvent } from "@mathpipe/observability";
import { getJobStore, requireUser, checkLimit, apiError } from "@/lib/api";
import { getStorageAsync } from "@/lib/storage";
import { storageKey } from "@mathpipe/storage";
import { resolveQuotas, authorizeConversion, authorizeFileSize, countActiveJobs, reserveQuota, refundQuota, checkR2FreeTierCap } from "@/lib/quotas";
import { inspectPdf, looksLikePdf, countPdfPages } from "@/lib/pdf";
import { getD1, requireD1 } from "@/lib/d1";
import { ensureProfileD1 } from "@mathpipe/db";
import { insertArtifact } from "@/lib/repo";
import { dispatchConversion } from "@/lib/dispatch";
import { checkDailyFreeIpLimit } from "@/lib/api";

export const runtime = "nodejs";

export async function POST(req: Request) {
  const requestId = newRequestId();
  const limited = checkLimit(req, "upload");
  if (!limited.ok) return limited.response;

  const auth = await requireUser();
  if ("response" in auth) return auth.response;
  const ctx = startRequest(requestId, { userId: auth.user.id });

  let form: FormData;
  try {
    form = await req.formData();
  } catch {
    return apiError("INVALID_INPUT", "Request must be multipart form data.", requestId);
  }
  const file = form.get("file");
  const mode = form.get("mode");
  const pageRange = form.get("pageRange");
  const idempotencyKey = form.get("idempotencyKey");
  if (!(file instanceof Blob) || (mode !== "standard" && mode !== "verified")) {
    return apiError("INVALID_INPUT", "Fields required: file (PDF), mode (standard|verified).", requestId);
  }

  let quotasData: Awaited<ReturnType<typeof resolveQuotas>>;
  try {
    quotasData = await resolveQuotas(auth.user.id);
  } catch {
    return apiError("INTERNAL", "Service temporarily unavailable.", requestId, undefined, 503);
  }
  const { quotas, usedConversion, usedVerified } = quotasData;

  const maxBytes = Math.min(quotas.maxFileMb, 25) * 1024 * 1024;
  if (file.size > maxBytes) {
    return apiError("FILE_TOO_LARGE", "File exceeds the maximum upload size.", requestId, undefined, 400);
  }

  const bytes = new Uint8Array(await file.arrayBuffer());
  if (!looksLikePdf(bytes)) {
    return apiError("FILE_INVALID", "That file is not a PDF.", requestId);
  }

  const pdf = await inspectPdf(bytes);
  if (!pdf.ok) {
    return apiError(
      pdf.reason === "encrypted" ? "FILE_ENCRYPTED" : "FILE_INVALID",
      pdf.reason === "encrypted" ? "Encrypted PDFs are not supported." : "Could not read PDF page count.",
      requestId,
      undefined,
      400
    );
  }
  const pages = pdf.pages;

  if (quotas.planId === "free") {
    const ipLimit = await checkDailyFreeIpLimit(req);
    if (!ipLimit.ok) return ipLimit.response;
  }

  const active = await countActiveJobs(auth.user.id);
  if (active >= quotas.maxConcurrentJobs) {
    return apiError("RATE_LIMITED", "Too many concurrent conversions. Please wait for one to finish.", requestId, undefined, 429);
  }

  const [rangeStart, rangeEnd] = (typeof pageRange === "string" ? pageRange.split("-") : []).map(Number);
  const firstPage = Math.max(1, isNaN(rangeStart) ? 1 : rangeStart);
  const lastPage = Math.min(pages, Math.max(firstPage, isNaN(rangeEnd) ? pages : rangeEnd), quotas.maxPagesPerJob);
  const pagesToCharge = Math.max(1, lastPage - firstPage + 1);

  const quota = authorizeConversion(
    quotas,
    {
      conversionUsed: usedConversion,
      conversionAllowed: quotas.conversionPages,
      verifiedUsed: usedVerified,
      verifiedAllowed: quotas.verifiedPages,
      conversionRemaining: Math.max(0, quotas.conversionPages - usedConversion),
      verifiedRemaining: Math.max(0, quotas.verifiedPages - usedVerified),
    },
    pagesToCharge,
    mode,
  );
  if (!quota.ok) return apiError(quota.code, quota.message, requestId);

  const jobId = randomUUID();
  const d1Configured = (await getD1()) !== null;
  if (d1Configured) {
    await ensureProfileD1(await requireD1(), auth.user.id, auth.user.email);
  }
  await reserveQuota({ userId: auth.user.id, jobId, mode, pages: pagesToCharge });

  const key = storageKey(auth.user.id, jobId, "source.pdf");
  try {
    const r2Cap = await checkR2FreeTierCap();
    if (!r2Cap.ok) {
      await refundQuota({ jobId }).catch(() => {});
      return apiError("INTERNAL", "Storage capacity temporarily full. Please try again shortly.", requestId, undefined, 503);
    }
    await (await getStorageAsync()).put(key, bytes, { contentType: "application/pdf" });
  } catch (e) {
    await refundQuota({ jobId }).catch(() => {});
    logEvent(ctx, "upload_store_failed", {});
    return apiError("INTERNAL", "Could not store the upload. Please retry.", requestId);
  }

  const store = await getJobStore();

  const createdRes = await store.create({
    id: jobId,
    userId: auth.user.id,
    sourceFileId: key,
    mode,
    pageRange: typeof pageRange === "string" && pageRange ? pageRange : null,
    idempotencyKey: typeof idempotencyKey === "string" && idempotencyKey ? idempotencyKey : randomUUID(),
  });

  if ("created" in createdRes && !createdRes.created) {
    await refundQuota({ jobId }).catch(() => {});
    return Response.json({ apiVersion: API_VERSION, job: toSnapshot(createdRes.job), pages }, { status: 200 });
  }

  const job = createdRes.job;
  if (d1Configured) {
    await insertArtifact({
      jobId: job.id,
      userId: auth.user.id,
      kind: "source",
      storageKey: key,
      contentType: "application/pdf",
      sizeBytes: bytes.length,
    });
  }

  await store.transition(job.id, "validating");
  await store.transition(job.id, "queued");
  logEvent(ctx, "job_created", { jobId: job.id, mode, pages });

  await dispatchConversion({
    jobId: job.id,
    userId: auth.user.id,
    sourceKey: key,
    origin: new URL(req.url).origin,
    firstPage,
    lastPage,
  });

  return Response.json(
    { apiVersion: API_VERSION, job: toSnapshot(job), pages },
    { status: 201 },
  );
}
```
