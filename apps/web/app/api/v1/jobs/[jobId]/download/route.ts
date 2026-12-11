import { newRequestId, API_VERSION } from "@mathpipe/shared";
import { getJobStore, requireUser, checkLimit, apiError } from "@/lib/api";
import { getObjectStorage } from "@/lib/storage";
import { getD1 } from "@/lib/d1";
import { latestOutputKey } from "@/lib/repo";

export const runtime = "nodejs";

/** GET /api/v1/jobs/[jobId]/download — ownership-checked signed URL. */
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

  // Newest output artifact wins.
  let key: string | null = null;
  if ((await getD1()) !== null) {
    key = await latestOutputKey(jobId, auth.user.id);
  }
  if (!key) {
    return apiError("NOT_FOUND", "No finished document for this job yet.", requestId);
  }
  const url = await getObjectStorage().presignedDownloadUrl(key, 3600);
  return Response.json({ apiVersion: API_VERSION, url, expiresIn: 3600 });
}
