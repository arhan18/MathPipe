import { NextResponse } from "next/server";

export function middleware(req: Request): NextResponse | undefined {
  const method = req.method;
  const mutatingMethods = ["POST", "PUT", "PATCH", "DELETE"];

  if (!mutatingMethods.includes(method)) {
    return NextResponse.next();
  }

  const url = new URL(req.url);
  if (url.pathname === "/api/v1/billing/webhook") {
    return NextResponse.next();
  }

  const origin = req.headers.get("origin");
  if (origin) {
    try {
      const originUrl = new URL(origin);
      const allowedHosts = new Set([
        url.host,
        "mathpipe.com",
        "www.mathpipe.com",
        "mathpipe.arhanahmad.com",
        "localhost:3000",
        "127.0.0.1:3000",
      ]);

      if (!allowedHosts.has(originUrl.host)) {
        return NextResponse.json(
          { ok: false, error: "Forbidden origin" },
          { status: 403 }
        );
      }
    } catch {
      return NextResponse.json(
        { ok: false, error: "Forbidden origin" },
        { status: 403 }
      );
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/api/v1/:path*"],
};
