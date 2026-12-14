# Task: Update apps/web/lib/api.ts

Output path: `apps/web/lib/api.ts`

Apply these exact changes to `apps/web/lib/api.ts` while preserving all other exports and behavior verbatim:

1. Add helper `isAdminEmail(email?: string | null): boolean`:
```ts
export function isAdminEmail(email?: string | null): boolean {
  if (!email) return false;
  const allowlist = (process.env.ADMIN_EMAILS ?? "")
    .split(",")
    .map((s) => s.trim().toLowerCase())
    .filter(Boolean);
  return allowlist.includes(email.trim().toLowerCase());
}
```

2. Update `checkDailyFreeIpLimit`:
- Signature:
```ts
export async function checkDailyFreeIpLimit(
  req: Request,
  maxPerDay = 5,
  userEmail?: string | null,
): Promise<{ ok: true; rollback: () => Promise<void> } | { ok: false; response: NextResponse }>
```
- `const noop = async () => {};`
- If `isAdminEmail(userEmail)` is true, return `{ ok: true, rollback: noop }`.
- Compute `ipHash` and `day` as before. If `!db`, return `{ ok: true, rollback: noop }`.
- Run the existing atomic upsert `INSERT INTO ip_daily_limits (ip_hash, day, count) VALUES (?, ?, 1) ON CONFLICT(ip_hash, day) DO UPDATE SET count = count + 1 RETURNING count`.
- Define:
```ts
const rollback = async () => {
  await db
    .prepare("UPDATE ip_daily_limits SET count = MAX(0, count - 1) WHERE ip_hash = ? AND day = ?")
    .bind(ipHash, day)
    .run();
};
```
- If `count > maxPerDay`, call `await rollback().catch(() => {});` before returning `{ ok: false, response: apiError("RATE_LIMITED", "Daily free upload limit reached for this network.", newRequestId(), undefined, 429) }`.
- Otherwise return `{ ok: true, rollback }`.

Current verbatim `apps/web/lib/api.ts`:
```ts
import { cookies } from "next/headers";
import { createServerClient } from "@supabase/ssr";
import { NextResponse } from "next/server";
import { InMemoryJobStore, type JobStore } from "@mathpipe/jobs";
import { D1JobStore } from "@mathpipe/db";
import { TokenBucketLimiter, errorBody, newRequestId, statusFor, type AccountTier, type RouteGroup } from "@mathpipe/shared";
import { startRequest, logEvent } from "@mathpipe/observability";
import { getD1 } from "@/lib/d1";

const memoryStore = new InMemoryJobStore();

/** D1 store when configured; in-memory scaffold otherwise. */
export async function getJobStore(): Promise<JobStore> {
  const db = await getD1();
  if (db) {
    return new D1JobStore(db);
  }
  return memoryStore;
}

const limiter = new TokenBucketLimiter();
export function getLimiter() {
  return limiter;
}

export function isAuthConfigured(): boolean {
  return Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);
}

export interface AuthedUser {
  id: string;
  email: string | null;
}

export async function requireUser(): Promise<{ user: AuthedUser } | { response: NextResponse }> {
  if (!isAuthConfigured()) {
    return { response: apiError("AUTH_NOT_CONFIGURED", "Authentication is not configured yet.", newRequestId()) };
  }
  const jar = await cookies();
  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    { cookies: { getAll: () => jar.getAll(), setAll: () => {} } },
  );
  const { data } = await supabase.auth.getUser();
  if (!data.user) {
    return { response: apiError("INVALID_INPUT", "Sign in required.", newRequestId(), undefined, 401) };
  }
  return { user: { id: data.user.id, email: data.user.email ?? null } };
}

export function apiError(code: string, message: string, requestId: string, details?: Record<string, unknown>, statusOverride?: number) {
  return NextResponse.json(errorBody(code, message, requestId, details), {
    status: statusOverride ?? statusFor(code),
  });
}

export function clientIdentity(req: Request, userId?: string): string {
  if (userId) return `user:${userId}`;
  const ip = req.headers.get("cf-connecting-ip") || req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  return `ip:${ip}`;
}

export async function checkDailyFreeIpLimit(req: Request, maxPerDay = 5): Promise<{ ok: true } | { ok: false; response: NextResponse }> {
  const ip = req.headers.get("cf-connecting-ip") || req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  const msgUint8 = new TextEncoder().encode(ip);
  const hashBuffer = await crypto.subtle.digest("SHA-256", msgUint8);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  const ipHash = hashArray.map((b) => b.toString(16).padStart(2, "0")).join("");
  const day = new Date().toISOString().slice(0, 10);
  const db = await getD1();
  if (!db) return { ok: true };
  const stmt = db.prepare(
    "INSERT INTO ip_daily_limits (ip_hash, day, count) VALUES (?, ?, 1) ON CONFLICT(ip_hash, day) DO UPDATE SET count = count + 1 RETURNING count"
  );
  const result = await stmt.bind(ipHash, day).first<{ count: number }>();
  const count = result?.count ?? 1;
  if (count > maxPerDay) {
    return {
      ok: false,
      response: apiError("RATE_LIMITED", "Daily free upload limit reached for this network.", newRequestId(), undefined, 429),
    };
  }
  return { ok: true };
}

/** Phase 3 resolves the real tier from subscriptions; scaffold assumes free for authed users. */
export function tierFor(userId?: string): AccountTier {
  return userId ? "free" : "anonymous";
}

export function checkLimit(req: Request, route: RouteGroup, userId?: string): { ok: true } | { ok: false; response: NextResponse } {
  const requestId = newRequestId();
  const result = limiter.consume(clientIdentity(req, userId), route, tierFor(userId));
  if (!result.allowed) {
    logEvent(startRequest(requestId), "rate_limited", { route });
    const res = apiError("RATE_LIMITED", "Too many requests. Please try again shortly.", requestId, {
      retryAfterSeconds: result.retryAfterSeconds,
    });
    res.headers.set("Retry-After", String(result.retryAfterSeconds));
    return { ok: false, response: res };
  }
  return { ok: true };
}
```
