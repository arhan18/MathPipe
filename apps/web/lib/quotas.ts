import { getD1 } from "@/lib/d1";
import { activePlanId, planById, usageEventsSince } from "@/lib/repo";
import { deriveBalance, authorizeConversion, authorizeFileSize, type PlanQuotas } from "@mathpipe/usage";

/**
 * Server-side quota resolution: active subscription → plan quotas → live
 * balance from the usage ledger. No plan row means Free.
 */
export async function resolveQuotas(userId: string): Promise<{ quotas: PlanQuotas; usedConversion: number; usedVerified: number }> {
  const fallback: PlanQuotas = {
    planId: "free", conversionPages: 10, verifiedPages: 0,
    maxFileMb: 25, maxPagesPerJob: 25, maxConcurrentJobs: 1,
  };
  if (!(await getD1())) {
    return { quotas: fallback, usedConversion: 0, usedVerified: 0 };
  }
  try {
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
    return { quotas, usedConversion: balance.conversionUsed, usedVerified: balance.verifiedUsed };
  } catch {
    return { quotas: fallback, usedConversion: 0, usedVerified: 0 };
  }
}

export { authorizeConversion, authorizeFileSize, deriveBalance };
