import { getD1, newId } from "@/lib/d1";
import { activePlanId, planById, usageEventsSince } from "@/lib/repo";
import { deriveBalance, authorizeConversion, authorizeFileSize, type PlanQuotas } from "@mathpipe/usage";

export async function resolveQuotas(userId: string): Promise<{ quotas: PlanQuotas; usedConversion: number; usedVerified: number }> {
  const fallback: PlanQuotas = {
    planId: "free", conversionPages: 10, verifiedPages: 0,
    maxFileMb: 25, maxPagesPerJob: 25, maxConcurrentJobs: 1,
  };
  const d1 = await getD1();
  if (!d1) {
    return { quotas: fallback, usedConversion: 0, usedVerified: 0 };
  }

  const planId = await activePlanId(userId);
  const plan = await planById(planId);
  const quotas: PlanQuotas = plan
    ? {
        planId, conversionPages: plan.conversion_pages, verifiedPages: plan.verified_pages,
        maxFileMb: plan.max_file_mb, maxPagesPerJob: plan.max_pages_per_job,
        maxConcurrentJobs: plan.max_concurrent_jobs,
      }
    : fallback;

  const since = new Date(Date.now() - 30 * 24 * 3600 * 1000).toISOString();
  const events = await usageEventsSince(userId, since);
  const balance = deriveBalance(quotas, events as Array<{ kind: never; quantity: number }>);

  const reservations = await d1
    .prepare(
      "SELECT mode, SUM(pages_reserved) as reserved FROM quota_reservations WHERE user_id = ? AND status = 'reserved' GROUP BY mode"
    )
    .bind(userId)
    .all<{ mode: string; reserved: number }>();

  let reservedConversion = 0;
  let reservedVerified = 0;
  for (const row of reservations.results ?? []) {
    if (row.mode === "standard") reservedConversion += row.reserved;
    if (row.mode === "verified") reservedVerified += row.reserved;
  }

  return {
    quotas,
    usedConversion: balance.conversionUsed + reservedConversion,
    usedVerified: balance.verifiedUsed + reservedVerified,
  };
}

export async function countActiveJobs(userId: string): Promise<number> {
  const d1 = await getD1();
  if (!d1) return 0;
  const result = await d1
    .prepare(
      "SELECT COUNT(*) AS c FROM conversion_jobs WHERE user_id = ? AND state NOT IN ('completed', 'completed_with_warnings', 'failed', 'cancelled', 'expired')"
    )
    .bind(userId)
    .first<{ c: number }>();
  return result?.c ?? 0;
}

export async function reserveQuota(input: { userId: string; jobId: string; mode: "standard" | "verified"; pages: number }): Promise<void> {
  const d1 = await getD1();
  if (!d1) return;
  const now = new Date().toISOString();
  await d1
    .prepare(
      "INSERT INTO quota_reservations (id, user_id, job_id, mode, pages_reserved, status, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)"
    )
    .bind(newId(), input.userId, input.jobId, input.mode, input.pages, "reserved", now, now)
    .run();
}

export async function settleQuota(input: { jobId: string; actualPages: number }): Promise<void> {
  const d1 = await getD1();
  if (!d1) return;
  const now = new Date().toISOString();
  await d1
    .prepare(
      "UPDATE quota_reservations SET status = 'settled', pages_reserved = ?, updated_at = ? WHERE job_id = ? AND status = 'reserved'"
    )
    .bind(input.actualPages, now, input.jobId)
    .run();
}

export async function refundQuota(input: { jobId: string }): Promise<void> {
  const d1 = await getD1();
  if (!d1) return;
  const now = new Date().toISOString();
  await d1
    .prepare(
      "UPDATE quota_reservations SET status = 'refunded', updated_at = ? WHERE job_id = ? AND status = 'reserved'"
    )
    .bind(now, input.jobId)
    .run();
}

export async function checkR2FreeTierCap(): Promise<{ ok: true } | { ok: false; reason: string }> {
  const MAX_R2_ACTIVE_BYTES = 8 * 1024 * 1024 * 1024;
  const MAX_R2_MONTHLY_UPLOADS = 200_000;

  const d1 = await getD1();
  if (!d1) return { ok: true };

  try {
    const bytesRow = await d1
      .prepare(
        "SELECT COALESCE(SUM(size_bytes), 0) AS bytes FROM conversion_artifacts WHERE deleted_at IS NULL AND created_at >= datetime('now', '-24 hours')"
      )
      .first<{ bytes: number }>();

    const cntRow = await d1
      .prepare(
        "SELECT COUNT(*) AS cnt FROM conversion_artifacts WHERE created_at >= datetime('now', 'start of month')"
      )
      .first<{ cnt: number }>();

    if ((bytesRow?.bytes ?? 0) >= MAX_R2_ACTIVE_BYTES || (cntRow?.cnt ?? 0) >= MAX_R2_MONTHLY_UPLOADS) {
      return { ok: false, reason: "free_tier_cap" };
    }

    return { ok: true };
  } catch {
    return { ok: false, reason: "cap_check_failed" };
  }
}

export { authorizeConversion, authorizeFileSize, deriveBalance };
