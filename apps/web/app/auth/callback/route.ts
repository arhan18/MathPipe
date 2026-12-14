import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { getD1 } from "@/lib/d1";
import { ensureProfileD1 } from "@mathpipe/db";

type OtpType = "recovery" | "signup" | "magiclink" | "email" | "invite";

const OTP_TYPES: readonly OtpType[] = [
  "recovery",
  "signup",
  "magiclink",
  "email",
  "invite",
];

function isOtpType(value: string | null): value is OtpType {
  return value !== null && OTP_TYPES.includes(value as OtpType);
}

/** Only allow same-site relative paths as a post-login destination. */
function safeNext(value: string | null): string {
  if (!value) return "/dashboard";
  if (!value.startsWith("/") || value.startsWith("//")) return "/dashboard";
  return value;
}

function loginUrl(origin: string, message: string): URL {
  return new URL(`/login?error=${encodeURIComponent(message)}`, origin);
}

/**
 * PKCE/OTP callback for email confirmation, magic links, password recovery and
 * OAuth. Supabase redirects here with either a one-time `code` or a
 * `token_hash` plus `type`, which must be exchanged/verified and written to
 * cookies on the response.
 */
export async function GET(request: NextRequest) {
  const url = new URL(request.url);
  const code = url.searchParams.get("code");
  const tokenHash = url.searchParams.get("token_hash");
  const otpType = isOtpType(url.searchParams.get("type"))
    ? url.searchParams.get("type")
    : null;

  let nextParam = url.searchParams.get("next");
  if (otpType === "recovery" && !nextParam) {
    nextParam = "/reset-password";
  }
  const next = safeNext(nextParam);

  const providerError =
    url.searchParams.get("error_description") ?? url.searchParams.get("error");

  if (providerError) {
    return NextResponse.redirect(
      loginUrl(url.origin, "That link is invalid or has expired. Sign in to request a new one."),
    );
  }
  if (!code && !(tokenHash && otpType)) {
    return NextResponse.redirect(
      loginUrl(url.origin, "Missing confirmation code. Open the link from your email again."),
    );
  }

  const response = NextResponse.redirect(new URL(next, url.origin));
  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll: () => request.cookies.getAll(),
        setAll: (cookiesToSet) => {
          for (const { name, value, options } of cookiesToSet) {
            response.cookies.set(name, value, options);
          }
        },
      },
    },
  );

  const { data, error } = code
    ? await supabase.auth.exchangeCodeForSession(code)
    : await supabase.auth.verifyOtp({
        token_hash: tokenHash!,
        type: otpType!,
      });

  if (error) {
    return NextResponse.redirect(
      loginUrl(url.origin, "Could not complete sign in. The link may have expired."),
    );
  }

  // New auth users need a profiles row before they can own jobs or a
  // subscription. The DB trigger is not applied in every environment, so
  // bootstrap here as well (idempotent).
  if (data.user) {
    const db = await getD1();
    if (db) {
      try {
        await ensureProfileD1(
          db,
          data.user.id,
          data.user.email ?? null,
          data.user.email?.split("@")[0] ?? null,
        );
      } catch (err) {
        console.error("profile_bootstrap_failed", { userId: data.user.id, message: (err as Error).message });
      }
    }
  }

  return response;
}
