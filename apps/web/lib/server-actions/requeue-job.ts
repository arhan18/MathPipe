"use server";

import { requireAdmin } from "@/app/admin/gate";
import { getD1 } from "@/lib/d1";
import { adminRequeueJob } from "@/lib/repo";

export type RequeueResult = { ok: boolean; error: string | null };

export async function requeueJob(formData: FormData): Promise<RequeueResult> {
  const jobId = String(formData.get("jobId") ?? "");
  if (!jobId) return { ok: false, error: "Missing jobId." };
  const admin = await requireAdmin();
  if ("denied" in admin) return { ok: false, error: admin.denied };
  if ((await getD1()) === null) return { ok: false, error: "Database not connected." };
  const ok = await adminRequeueJob(jobId);
  return { ok, error: ok ? null : "Job not found or not requeueable." };
}
