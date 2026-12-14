import { getCloudflareContext } from "@opennextjs/cloudflare";

export interface R2BucketLike {
  put(
    key: string,
    value: Uint8Array | ArrayBuffer | ReadableStream,
    options?: { httpMetadata?: { contentType?: string } }
  ): Promise<unknown>;
  get(key: string): Promise<{
    body: ReadableStream;
    arrayBuffer(): Promise<ArrayBuffer>;
    size: number;
  } | null>;
  delete(key: string): Promise<void>;
  head(key: string): Promise<{ size: number } | null>;
}

export async function getR2Binding(): Promise<R2BucketLike | null> {
  try {
    const { env } = await getCloudflareContext({ async: true });
    return (env as Record<string, unknown>).R2 as R2BucketLike;
  } catch {
    return null;
  }
}

async function getEncoder(): Promise<TextEncoder> {
  return new TextEncoder();
}

async function getCryptoKey(secret: string): Promise<CryptoKey> {
  const encoder = new TextEncoder();
  const keyData = encoder.encode(secret);
  return await crypto.subtle.importKey(
    "raw",
    keyData,
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"]
  );
}

export async function signFileToken(
  jobId: string,
  kind: "source" | "output",
  exp: number,
  secret: string
): Promise<string> {
  const data = `${jobId}:${kind}:${exp}`;
  const encoder = new TextEncoder();
  const key = await getCryptoKey(secret);
  const sig = await crypto.subtle.sign("HMAC", key, encoder.encode(data));
  return Array.from(new Uint8Array(sig))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

export async function verifyFileToken(
  jobId: string,
  kind: "source" | "output",
  exp: number,
  sig: string | null,
  secret: string
): Promise<boolean> {
  if (!sig || !secret || !Number.isFinite(exp) || exp <= Math.floor(Date.now() / 1000)) {
    return false;
  }

  const expectedSig = await signFileToken(jobId, kind, exp, secret);
  
  if (sig.length !== expectedSig.length) return false;

  let valid = 0;
  for (let i = 0; i < sig.length; i++) {
    valid |= sig.charCodeAt(i) ^ expectedSig.charCodeAt(i);
  }
  return valid === 0;
}

export async function buildSignedFileUrl(
  base: string,
  jobId: string,
  kind: "source" | "output",
  ttlSeconds: number,
  secret: string
): Promise<string> {
  const exp = Math.floor(Date.now() / 1000) + ttlSeconds;
  const sig = await signFileToken(jobId, kind, exp, secret);
  return `${base.replace(/\/$/, "")}/api/internal/jobs/${encodeURIComponent(
    jobId
  )}/file?kind=${kind}&exp=${exp}&sig=${sig}`;
}
