import { getJobStore } from "@/lib/api";
import { getR2Binding, verifyFileToken } from "@/lib/r2-binding";
import { outputKey, DOCX_TYPE } from "@/lib/dispatch";

export const dynamic = "force-dynamic";

const MAX_OUTPUT_BYTES = 50 * 1024 * 1024;

async function authFile(req: Request, jobId: string, expectedKind?: "source" | "output") {
  const url = new URL(req.url);
  const kind = url.searchParams.get("kind");
  const exp = Number(url.searchParams.get("exp") ?? "0");
  const sig = url.searchParams.get("sig");

  if (kind !== "source" && kind !== "output") {
    return { ok: false, status: 403 as const };
  }
  if (expectedKind && kind !== expectedKind) {
    return { ok: false, status: 403 as const };
  }

  const valid = await verifyFileToken(jobId, kind, exp, sig, process.env.CALLBACK_SECRET ?? "");
  if (!valid) {
    return { ok: false, status: 403 as const };
  }

  return { ok: true as const, kind };
}

export async function GET(req: Request, { params }: { params: Promise<{ jobId: string }> }): Promise<Response> {
  const { jobId } = await params;
  const auth = await authFile(req, jobId);
  if (!auth.ok) {
    return new Response(null, { status: auth.status });
  }
  const { kind } = auth;

  const job = await (await getJobStore()).get(jobId);
  if (!job) {
    return new Response(null, { status: 404 });
  }

  const r2 = await getR2Binding();
  if (!r2) {
    return new Response(null, { status: 503 });
  }

  const key = kind === "source" ? job.sourceFileId : outputKey(job.userId, job.id);
  const obj = await r2.get(key);
  if (!obj) {
    return new Response(null, { status: 404 });
  }

  return new Response(obj.body, {
    headers: {
      "Content-Type": kind === "output" ? DOCX_TYPE : "application/pdf",
      "Content-Disposition": kind === "output" ? 'attachment; filename="mathpipe-' + jobId + '.docx"' : "inline",
      "Cache-Control": "private, no-store",
    },
  });
}

export async function PUT(req: Request, { params }: { params: Promise<{ jobId: string }> }): Promise<Response> {
  const { jobId } = await params;
  const auth = await authFile(req, jobId, "output");
  if (!auth.ok) {
    return new Response(null, { status: auth.status });
  }

  const job = await (await getJobStore()).get(jobId);
  if (!job) {
    return new Response(null, { status: 404 });
  }

  const r2 = await getR2Binding();
  if (!r2) {
    return new Response(null, { status: 503 });
  }

  const buf = await req.arrayBuffer();
  if (buf.byteLength > MAX_OUTPUT_BYTES) {
    return Response.json({ ok: false }, { status: 413 });
  }

  await r2.put(outputKey(job.userId, job.id), buf, { httpMetadata: { contentType: DOCX_TYPE } });
  return Response.json({ ok: true });
}
