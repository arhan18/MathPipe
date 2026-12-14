import { newRequestId, API_VERSION } from "@mathpipe/shared";
import { getJobStore, requireUser, checkLimit, apiError } from "@/lib/api";
import { getObjectStorage } from "@/lib/storage";
import { isR2Configured } from "@mathpipe/storage";
import { getR2Binding, buildSignedFileUrl } from "@/lib/r2-binding";
import { getD1 } from "@/lib/d1";
import { latestOutputKey } from "@/lib/repo";

export const runtime = "nodejs";

export async function GET(req: Request, { params }: { params: Promise<{ jobId: string }> }) {
  const requestId = newRequestId();
  const { jobId } = await params;
  const limited = checkLimit(req, "download");
  if (!limited.ok) return limited.response;

  const auth = await requireUser();
  if ("response" in auth) return auth.response;

  const job = await (await getJobStore()).get(jobId);
  if (!job || job.userId !== auth.user.id) {
    return apiError("NOT_FOUND", "No such job.", requestId);
  }
  if (job.state !== "completed" && job.state !== "completed_with_warnings") {
    return apiError("INVALID_INPUT", `Document is not ready (state: ${job.state}).`, requestId);
  }

  let key: string | null = null;
  if ((await getD1()) !== null) {
    key = await latestOutputKey(jobId, auth.user.id);
  }
  if (!key) {
    return apiError("NOT_FOUND", "No finished document for this job yet.", requestId);
  }
  let url: string;
  if (!isR2Configured() && (await getR2Binding()) && process.env.CALLBACK_SECRET) {
    const base = (process.env.PUBLIC_APP_URL || new URL(req.url).origin).replace(/\/$/, "");
    url = await buildSignedFileUrl(base, jobId, "output", 300, process.env.CALLBACK_SECRET);
  } else {
    url = await getObjectStorage().presignedDownloadUrl(key, 300);
  }
  return Response.json({ apiVersion: API_VERSION, url, expiresIn: 300 });
}
