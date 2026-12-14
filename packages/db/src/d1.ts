/**
 * D1-backed JobStore (Cloudflare SQLite). Same behaviour as SupabaseJobStore.
 * Login stays on Supabase Auth; user ids are Supabase UUID strings.
 */
import {
  canTransition,
  type ConversionJob,
  type CreateJobInput,
  type JobEvent,
  type JobState,
  type JobStore,
} from "@mathpipe/jobs";

export interface D1Statement {
  bind(...values: unknown[]): D1Statement;
  first<T = Record<string, unknown>>(): Promise<T | null>;
  all<T = Record<string, unknown>>(): Promise<{ results: T[] }>;
  run(): Promise<{ meta?: { changes?: number } }>;
}
export interface D1Like {
  prepare(sql: string): D1Statement;
}

export function nowIso(): string { return new Date().toISOString(); }

interface JobRow {
  id: string;
  user_id: string;
  source_file_id: string;
  mode: string;
  page_range: string | null;
  state: string;
  error_code: string | null;
  retryable: number;
  warning_count: number;
  artifact_id: string | null;
  sequence: number;
  idempotency_key: string | null;
  created_at: string;
  updated_at: string;
}

function toJob(row: JobRow): ConversionJob {
  return {
    id: row.id,
    userId: row.user_id,
    sourceFileId: row.source_file_id,
    mode: row.mode as any,
    pageRange: row.page_range ?? null,
    state: row.state as JobState,
    errorCode: row.error_code as any,
    retryable: row.retryable === 1,
    warningCount: row.warning_count,
    artifactId: row.artifact_id ?? null,
    sequence: row.sequence,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export async function ensureProfileD1(db: D1Like, userId: string, email?: string | null, displayName?: string | null): Promise<void> {
  const now = nowIso();
  await db.prepare("INSERT OR IGNORE INTO profiles (id, email, display_name, created_at) VALUES (?, ?, ?, ?)").bind(userId, email ?? null, displayName ?? null, now).run();
  if (email) {
    await db.prepare("UPDATE profiles SET email = ? WHERE id = ? AND (email IS NULL OR email != ?)").bind(email, userId, email).run();
  }
}

export class D1JobStore implements JobStore {
  constructor(private db: D1Like) {}

  async create(input: CreateJobInput): Promise<{ job: ConversionJob; replayed: boolean }> {
    const existing = await this.db.prepare("SELECT * FROM conversion_jobs WHERE idempotency_key = ?").bind(input.idempotencyKey).first<JobRow>();
    if (existing) return { job: toJob(existing), replayed: true };

    const now = nowIso();
    await this.db.prepare(`
      INSERT INTO conversion_jobs (id, user_id, source_file_id, source_artifact_key, mode, page_range, state, idempotency_key, retryable, warning_count, sequence, created_at, updated_at)
      VALUES (?, ?, ?, ?, ?, ?, 'uploaded', ?, 0, 0, 0, ?, ?)
    `).bind(input.id, input.userId, input.sourceFileId, input.sourceFileId, input.mode, input.pageRange ?? null, input.idempotencyKey, now, now).run();

    const job = await this.get(input.id);
    if (!job) throw new Error("job create failed");
    return { job, replayed: false };
  }

  async get(jobId: string): Promise<ConversionJob | null> {
    const row = await this.db.prepare("SELECT * FROM conversion_jobs WHERE id = ?").bind(jobId).first<JobRow>();
    return row ? toJob(row) : null;
  }

  async transition(jobId: string, to: JobState, patch?: Partial<Pick<ConversionJob, "errorCode" | "retryable" | "warningCount" | "artifactId">>): Promise<ConversionJob | null> {
    const current = await this.get(jobId);
    if (!current || !canTransition(current.state, to)) return null;

    const updated = {
      errorCode: patch?.errorCode ?? current.errorCode,
      retryable: patch?.retryable ?? current.retryable,
      warningCount: patch?.warningCount ?? current.warningCount,
      artifactId: patch?.artifactId ?? current.artifactId,
    };

    const res = await this.db.prepare(`
      UPDATE conversion_jobs 
      SET state=?, error_code=?, retryable=?, warning_count=?, artifact_id=?, sequence=?, updated_at=? 
      WHERE id=? AND sequence=?
    `).bind(to, updated.errorCode ?? null, updated.retryable ? 1 : 0, updated.warningCount, updated.artifactId ?? null, current.sequence + 1, nowIso(), jobId, current.sequence).run();

    if (!res.meta?.changes) return null;
    return this.get(jobId);
  }

  async appendEvent(jobId: string, event: Omit<JobEvent, "apiVersion" | "sequence" | "occurredAt">): Promise<JobEvent | null> {
    const job = await this.get(jobId);
    if (!job) return null;

    const sequence = job.sequence + 1;
    const now = nowIso();
    const full: JobEvent = {
      ...event,
      apiVersion: "1",
      sequence,
      occurredAt: now,
    };
    const payload = JSON.stringify({
      message: full.message,
      artifactId: full.artifactId,
      errorCode: full.errorCode,
      retryable: full.retryable,
      warningCount: full.warningCount,
      progress: full.progress,
    });

    try {
      await this.db.prepare(`
        INSERT INTO job_events (job_id, sequence, type, state, stage, payload, created_at)
        VALUES (?, ?, ?, ?, ?, ?, ?)
      `).bind(jobId, sequence, full.type, full.state, full.stage, payload, now).run();

      return full;
    } catch {
      return null;
    }
  }

  async eventsSince(jobId: string, afterSequence: number, limit = 100): Promise<JobEvent[]> {
    const { results } = await this.db.prepare("SELECT * FROM job_events WHERE job_id = ? AND sequence > ? ORDER BY sequence ASC LIMIT ?")
      .bind(jobId, afterSequence, limit)
      .all<{ job_id: string; sequence: number; type: string; state: string; stage: string; payload: string; created_at: string }>();

    return results.map(row => ({
      apiVersion: "1",
      sequence: row.sequence,
      jobId: row.job_id,
      type: row.type,
      state: row.state,
      stage: row.stage,
      occurredAt: row.created_at,
      ...(JSON.parse(row.payload ?? "{}") as Record<string, unknown>),
    }) as unknown as JobEvent);
  }
}
