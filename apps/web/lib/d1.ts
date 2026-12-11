import { getCloudflareContext } from "@opennextjs/cloudflare";
import type { D1Like } from "@mathpipe/db";

/**
 * D1 database binding ("DB" in wrangler.jsonc). Returns null when the app
 * runs without the binding (plain `next dev` with no Cloudflare context).
 */
export async function getD1(): Promise<D1Like | null> {
  try {
    const { env } = await getCloudflareContext({ async: true });
    const db = (env as Record<string, unknown>).DB;
    return db ? (db as D1Like) : null;
  } catch {
    return null;
  }
}

export async function requireD1(): Promise<D1Like> {
  const db = await getD1();
  if (!db) throw new Error("D1 binding DB is not configured.");
  return db;
}

export function newId(): string {
  return crypto.randomUUID();
}
