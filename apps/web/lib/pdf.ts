/** PDF page count without rendering. Pure JS — runs in Node and Workers. */
export async function inspectPdf(
  bytes: Uint8Array
): Promise<{ ok: true; pages: number } | { ok: false; reason: "encrypted" | "invalid" }> {
  try {
    const { PDFDocument } = await import("pdf-lib");
    const doc = await PDFDocument.load(bytes);
    const pages = doc.getPageCount();
    return Number.isFinite(pages) && pages > 0 ? { ok: true, pages } : { ok: false, reason: "invalid" };
  } catch (e) {
    const message = (e instanceof Error ? e.message : String(e)).toLowerCase();
    if (message.includes("encrypt") || message.includes("password")) {
      return { ok: false, reason: "encrypted" };
    }
    return { ok: false, reason: "invalid" };
  }
}

export async function countPdfPages(bytes: Uint8Array): Promise<number | null> {
  const res = await inspectPdf(bytes);
  return res.ok ? res.pages : null;
}

export function looksLikePdf(bytes: Uint8Array): boolean {
  return (
    bytes.length > 4 &&
    bytes[0] === 0x25 &&
    bytes[1] === 0x50 &&
    bytes[2] === 0x44 &&
    bytes[3] === 0x46
  );
}
