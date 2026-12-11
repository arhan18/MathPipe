import type { D1Like } from "@mathpipe/db";
import { requireD1, newId } from "@/lib/d1";

async function db(): Promise<D1Like> {
  return requireD1();
}

const now = () => new Date().toISOString();

export interface JobListRow {
  id: string;
  state: string;
  mode: string;
  warning_count: number;
  error_code: string | null;
  created_at: string;
  updated_at: string;
  user_id: string;
}

export interface PlanRow {
  id: string;
  conversion_pages: number;
  verified_pages: number;
  max_file_mb: number;
  max_pages_per_job: number;
  max_concurrent_jobs: number;
}

export interface SubscriptionRow {
  id: string;
  user_id: string;
  plan_id: string;
  status: string;
  current_period_end: string | null;
  provider_customer_id: string | null;
  provider_subscription_id: string | null;
}

export interface FeedbackRow {
  id: string;
  user_id: string;
  job_id: string | null;
  rating: number | null;
  category: string | null;
  comment: string | null;
  created_at: string;
}

export interface ProfileRow {
  id: string;
  email: string | null;
  display_name: string | null;
}

export async function listJobsForUser(userId: string, limit: number): Promise<JobListRow[]> {
  const database = await db();
  const sql = `SELECT id,state,mode,warning_count,error_code,created_at,updated_at,user_id FROM conversion_jobs WHERE user_id = ? ORDER BY created_at DESC LIMIT ?`;
  const res = await database.prepare(sql).bind(userId, limit).all<JobListRow>();
  return res.results;
}

export async function latestOutputKey(jobId: string, userId: string): Promise<string | null> {
  const database = await db();
  const sql = `SELECT storage_key FROM conversion_artifacts WHERE job_id = ? AND user_id = ? AND kind = 'output' AND deleted_at IS NULL ORDER BY created_at DESC LIMIT 1`;
  const res = await database.prepare(sql).bind(jobId, userId).first<{ storage_key: string }>();
  return res ? res.storage_key : null;
}

export async function insertArtifact(a: {
  jobId: string;
  userId: string;
  kind: "source" | "output";
  storageKey: string;
  contentType?: string | null;
  sizeBytes?: number | null;
}): Promise<void> {
  const database = await db();
  const sql = `INSERT INTO conversion_artifacts (id, job_id, user_id, kind, storage_key, content_type, size_bytes, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`;
  await database
    .prepare(sql)
    .bind(
      newId(),
      a.jobId,
      a.userId,
      a.kind,
      a.storageKey,
      a.contentType ?? null,
      a.sizeBytes ?? null,
      now()
    )
    .run();
}

export async function activePlanId(userId: string): Promise<string> {
  const database = await db();
  const sql = `SELECT plan_id FROM subscriptions WHERE user_id = ? AND status = 'active' LIMIT 1`;
  const res = await database.prepare(sql).bind(userId).first<{ plan_id: string }>();
  return res ? res.plan_id : "free";
}

export async function planById(planId: string): Promise<PlanRow | null> {
  const database = await db();
  const sql = `SELECT id, conversion_pages, verified_pages, max_file_mb, max_pages_per_job, max_concurrent_jobs FROM plans WHERE id = ?`;
  return await database.prepare(sql).bind(planId).first<PlanRow>();
}

export async function usageEventsSince(
  userId: string,
  sinceIso: string
): Promise<Array<{ kind: string; quantity: number }>> {
  const database = await db();
  const sql = `SELECT kind, quantity FROM usage_events WHERE user_id = ? AND created_at >= ?`;
  const res = await database.prepare(sql).bind(userId, sinceIso).all<{ kind: string; quantity: number }>();
  return res.results;
}

export async function insertFeedback(f: {
  userId: string;
  jobId: string | null;
  rating: boolean | null;
  category: string | null;
  comment: string | null;
}): Promise<void> {
  const database = await db();
  const val = f.rating === null ? null : f.rating ? 1 : 0;
  const sql = `INSERT INTO feedback (id, user_id, job_id, rating, category, comment, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)`;
  await database
    .prepare(sql)
    .bind(newId(), f.userId, f.jobId, val, f.category, f.comment, now())
    .run();
}

export async function billingEventSeen(eventId: string): Promise<boolean> {
  const database = await db();
  const sql = `SELECT id FROM billing_events WHERE event_id = ? LIMIT 1`;
  const res = await database.prepare(sql).bind(eventId).first<{ id: string }>();
  return !!res;
}

export async function insertBillingEvent(e: {
  provider: string;
  eventId: string;
  type: string;
  userId: string | null;
  payload: unknown;
}): Promise<void> {
  const database = await db();
  const sql = `INSERT INTO billing_events (id, provider, event_id, type, user_id, payload, processed_at) VALUES (?, ?, ?, ?, ?, ?, ?)`;
  await database
    .prepare(sql)
    .bind(newId(), e.provider, e.eventId, e.type, e.userId, JSON.stringify(e.payload), now())
    .run();
}

export async function activeSubscription(userId: string): Promise<SubscriptionRow | null> {
  const database = await db();
  const sql = `SELECT id, user_id, plan_id, status, current_period_end, provider_customer_id, provider_subscription_id FROM subscriptions WHERE user_id = ? AND status = 'active' LIMIT 1`;
  return await database.prepare(sql).bind(userId).first<SubscriptionRow>();
}

export async function updateSubscription(
  id: string,
  patch: { plan_id?: string; status?: string; current_period_end?: string | null }
): Promise<void> {
  const sets: string[] = [];
  const values: any[] = [];

  if (patch.plan_id !== undefined) {
    sets.push("plan_id = ?");
    values.push(patch.plan_id);
  }
  if (patch.status !== undefined) {
    sets.push("status = ?");
    values.push(patch.status);
  }
  if (patch.current_period_end !== undefined) {
    sets.push("current_period_end = ?");
    values.push(patch.current_period_end);
  }

  if (sets.length === 0) return;

  const database = await db();
  values.push(id);
  const sql = `UPDATE subscriptions SET ${sets.join(", ")} WHERE id = ?`;
  await database.prepare(sql).bind(...values).run();
}

export async function insertSubscription(userId: string, planId: string): Promise<void> {
  const database = await db();
  const sql = `INSERT INTO subscriptions (id, user_id, plan_id, status, created_at) VALUES (?, ?, ?, 'active', ?)`;
  await database.prepare(sql).bind(newId(), userId, planId, now()).run();
}

export async function insertAdminEvent(e: {
  actor: string;
  action: string;
  target?: string | null;
  detail?: unknown;
}): Promise<void> {
  const database = await db();
  const sql = `INSERT INTO admin_events (id, actor, action, target, detail, created_at) VALUES (?, ?, ?, ?, ?, ?)`;
  await database
    .prepare(sql)
    .bind(
      newId(),
      e.actor,
      e.action,
      e.target ?? null,
      e.detail !== undefined ? JSON.stringify(e.detail) : null,
      now()
    )
    .run();
}

export async function adminRecentJobs(limit: number): Promise<JobListRow[]> {
  const database = await db();
  const sql = `SELECT id,state,mode,warning_count,error_code,created_at,updated_at,user_id FROM conversion_jobs ORDER BY updated_at DESC LIMIT ?`;
  const res = await database.prepare(sql).bind(limit).all<JobListRow>();
  return res.results;
}

export async function adminJobsInStates(states: string[], limit: number): Promise<JobListRow[]> {
  if (states.length === 0) return [];
  const database = await db();
  const placeholders = states.map(() => "?").join(", ");
  const sql = `SELECT id,state,mode,warning_count,error_code,created_at,updated_at,user_id FROM conversion_jobs WHERE state IN (${placeholders}) ORDER BY updated_at DESC LIMIT ?`;
  const res = await database.prepare(sql).bind(...states, limit).all<JobListRow>();
  return res.results;
}

export async function adminErrorCounts(
  sinceIso: string,
  limit: number
): Promise<Array<{ error_code: string; count: number }>> {
  const database = await db();
  const sql = `SELECT error_code, COUNT(*) AS count FROM conversion_jobs WHERE error_code IS NOT NULL AND updated_at >= ? GROUP BY error_code ORDER BY count DESC LIMIT ?`;
  const res = await database.prepare(sql).bind(sinceIso, limit).all<{ error_code: string; count: number }>();
  return res.results;
}

export async function adminJobStates(): Promise<Array<{ state: string; user_id: string }>> {
  const database = await db();
  const sql = `SELECT state, user_id FROM conversion_jobs ORDER BY created_at DESC LIMIT 5000`;
  const res = await database.prepare(sql).all<{ state: string; user_id: string }>();
  return res.results;
}

export async function adminProfiles(limit: number): Promise<ProfileRow[]> {
  const database = await db();
  const sql = `SELECT id, email, display_name FROM profiles ORDER BY created_at DESC LIMIT ?`;
  const res = await database.prepare(sql).bind(limit).all<ProfileRow>();
  return res.results;
}

export async function adminSubscriptions(limit: number): Promise<SubscriptionRow[]> {
  const database = await db();
  const sql = `SELECT id, user_id, plan_id, status, current_period_end, provider_customer_id, provider_subscription_id FROM subscriptions ORDER BY created_at DESC LIMIT ?`;
  const res = await database.prepare(sql).bind(limit).all<SubscriptionRow>();
  return res.results;
}

export async function adminFeedback(limit: number): Promise<FeedbackRow[]> {
  const database = await db();
  const sql = `SELECT id, user_id, job_id, rating, category, comment, created_at FROM feedback ORDER BY created_at DESC LIMIT ?`;
  const res = await database.prepare(sql).bind(limit).all<FeedbackRow>();
  return res.results;
}

export async function adminRequeueJob(jobId: string): Promise<boolean> {
  const database = await db();
  const checkSql = `SELECT state FROM conversion_jobs WHERE id = ?`;
  const job = await database.prepare(checkSql).bind(jobId).first<{ state: string }>();
  if (!job) return false;
  if (job.state !== "failed" && job.state !== "expired") {
    return false;
  }
  const updateSql = `UPDATE conversion_jobs SET state='queued', error_code=NULL, retryable=1, sequence=sequence+1, updated_at=? WHERE id=? AND state=?`;
  const res = await database.prepare(updateSql).bind(now(), jobId, job.state).run();
  return res.meta?.changes === 1;
}
