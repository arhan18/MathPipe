"use client";

import Link from "next/link";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { supabaseBrowser } from "@/lib/supabase-client";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    const appUrl = window.location.origin;
    const { error: sendError } = await supabaseBrowser().auth.resetPasswordForEmail(email, {
      redirectTo: `${appUrl}/auth/callback?next=/reset-password`,
    });
    setBusy(false);
    if (sendError) {
      setError(sendError.message);
      return;
    }
    setSent(true);
  };

  return (
    <div className="mx-auto max-w-md rounded-2xl border border-[#E5E7EB] bg-white p-8 shadow-sm">
      <h1 className="font-display text-4xl">Reset password</h1>
      <p className="mt-2 text-neutral-400">
        We send a one-time link. It expires shortly after it is issued.
      </p>
      {sent ? (
        <p className="mt-8 rounded-xl border border-white/15 bg-ink-soft p-4 text-sm">
          If an account exists for {email}, a reset link is on its way.
        </p>
      ) : (
        <form onSubmit={submit} className="mt-8 space-y-4">
          <label className="block">
            <span className="text-sm text-neutral-400">Email</span>
            <input
              type="email" required autoComplete="email" value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="mt-1 w-full rounded-xl border border-[#D1D5DB] bg-white px-4 py-3 text-[#111827] outline-none focus:border-accent"
            />
          </label>
          {error && <p role="alert" className="text-sm text-red-300">{error}</p>}
          <Button size="lg" className="w-full" disabled={busy}>
            {busy ? "Sending…" : "Send reset link"}
          </Button>
        </form>
      )}
      <p className="mt-4 text-sm text-neutral-400">
        <Link href="/login" className="text-accent hover:underline">Back to sign in</Link>
      </p>
    </div>
  );
}
