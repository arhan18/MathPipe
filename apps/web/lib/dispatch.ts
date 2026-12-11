import { R2Storage, isR2Configured, storageKey } from "@mathpipe/storage";

export const DOCX_TYPE = "application/vnd.openxmlformats-officedocument.wordprocessingml.document";

export function outputKey(userId: string, jobId: string): string {
  return storageKey(userId, jobId, "output.docx");
}

export async function dispatchConversion(input: {
  jobId: string;
  userId: string;
  sourceKey: string;
  origin: string;
  firstPage?: number;
  lastPage?: number | null;
}): Promise<boolean> {
  const startUrl = process.env.MODAL_START_URL;
  const token = process.env.CONVERTER_TOKEN;

  if (!startUrl || !token || !isR2Configured()) {
    return false;
  }

  try {
    const r2 = new R2Storage();
    const pdfUrl = await r2.presignedDownloadUrl(input.sourceKey, 3600);
    const uploadUrl = await r2.presignedUploadUrl(
      outputKey(input.userId, input.jobId),
      DOCX_TYPE,
      7200,
    );

    const base = (process.env.PUBLIC_APP_URL || input.origin).replace(/\/$/, "");
    const callbackUrl = `${base}/api/internal/jobs/callback`;

    const response = await fetch(startUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        token,
        job_id: input.jobId,
        pdf_url: pdfUrl,
        upload_url: uploadUrl,
        callback_url: callbackUrl,
        first_page: input.firstPage ?? 1,
        last_page: input.lastPage ?? null,
      }),
      signal: AbortSignal.timeout(15000),
    });

    if (!response.ok) {
      return false;
    }

    const body: unknown = await response.json();

    if (typeof body !== "object" || body === null || !("ok" in body)) {
      return false;
    }

    return body.ok === true;
  } catch {
    return false;
  }
}
