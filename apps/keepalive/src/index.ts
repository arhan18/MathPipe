export interface Env {
  SUPABASE_URL: string;
  SUPABASE_ANON_KEY: string;
}

interface ScheduledController {
  cron: string;
  scheduledTime: number;
}

interface ExecutionContext {
  waitUntil(p: Promise<unknown>): void;
}

const PING_PATHS = ["/auth/v1/health", "/rest/v1/"] as const;
const PING_TIMEOUT_MS = 15000;

async function ping(
  env: Env,
): Promise<{ ok: boolean; results: Array<{ path: string; status: number }> }> {
  const baseUrl = env.SUPABASE_URL.replace(/\/$/, "");
  const headers = {
    apikey: env.SUPABASE_ANON_KEY,
    Authorization: "Bearer " + env.SUPABASE_ANON_KEY,
  };

  const results: Array<{ path: string; status: number }> = [];

  for (const path of PING_PATHS) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), PING_TIMEOUT_MS);
    let status = 0;

    try {
      const response = await fetch(baseUrl + path, {
        headers,
        signal: controller.signal,
      });
      status = response.status;
    } catch {
      status = 0;
    } finally {
      clearTimeout(timer);
    }

    results.push({ path, status });
  }

  const ok = results.every((r) => r.status >= 200 && r.status <= 499);
  return { ok, results };
}

export default {
  scheduled(
    _controller: ScheduledController,
    env: Env,
    ctx: ExecutionContext,
  ): void {
    ctx.waitUntil(
      ping(env).then((r) =>
        console.log(JSON.stringify({ event: "supabase_keepalive", ...r })),
      ),
    );
  },

  fetch(req: Request, _env: Env): Response {
    const url = new URL(req.url);
    if (req.method === "GET" && url.pathname === "/health") {
      return Response.json({ ok: true });
    }
    return new Response("Not Found", { status: 404 });
  },
};
