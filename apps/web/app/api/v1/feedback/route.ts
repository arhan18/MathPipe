import { API_VERSION, newRequestId } from "@mathpipe/shared";
import { ensureProfileD1 } from "@mathpipe/db";
import { getJobStore, requireUser, checkLimit, apiError } from "@/lib/api";
import { requireD1 } from "@/lib/d1";
import { insertFeedback } from "@/lib/repo";

export const runtime = "nodejs";

/** POST /api/v1/feedback — { jobId, rating: boolean, category?, comment? }. */
export async function POST(req: Request) {
  const requestId = newRequestId();
  const limited = checkLimit(req, "feedback");
  if (!limited.ok) return limited.response;

  const auth = await requireUser();
  if ("response" in auth) return auth.response;

  let body: { jobId?: unknown; rating?: unknown; category?: unknown; comment?: unknown };
  try {
    body = await req.json();
  } catch {
    return apiError("INVALID_INPUT", "Request must be JSON.", requestId);
  }
  if (typeof body.jobId !== "string" || typeof body.rating !== "boolean") {
    return apiError("INVALID_INPUT", "Fields required: jobId (string), rating (boolean).", requestId);
  }
  const category = typeof body.category === "string" ? body.category : null;
  const comment = typeof body.comment === "string" ? body.comment.slice(0, 2000) : null;

  const job = await (await getJobStore()).get(body.jobId);
  if (!job || job.userId !== auth.user.id) {
    return apiError("NOT_FOUND", "Job not found.", requestId, undefined, 404);
  }

  try {
    await ensureProfileD1(await requireD1(), auth.user.id, auth.user.email);
    await insertFeedback({
      userId: auth.user.id,
      jobId: job.id,
      rating: body.rating,
      category,
      comment,
    });
  } catch {
    return apiError("INTERNAL", "Could not save feedback. Please retry.", requestId);
  }

  return Response.json({ apiVersion: API_VERSION, ok: true }, { status: 201 });
}
