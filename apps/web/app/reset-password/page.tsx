"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { supabaseBrowser } from "@/lib/supabase-client";

export default function ResetPasswordPage() {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [hasSession, setHasSession] = useState<boolean | null>(null);

  useEffect(() => {
    const supabase = supabaseBrowser();
    const { data: subscription } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === "PASSWORD_RECOVERY" || session) setHasSession(true);
    });

    (async () => {
      try {
        const params = new URLSearchParams(window.location.search);
        const code = params.get("code");
        const tokenHash = params.get("token_hash");
        const type = params.get("type");

        if (code) {
          await supabase.auth.exchangeCodeForSession(code);
        } else if (tokenHash && type === "recovery") {
          await supabase.auth.verifyOtp({ token_hash: tokenHash, type: "recovery" });
        }

        const { data } = await supabase.auth.getSession();
        setHasSession(Boolean(data.session));
      } catch {
        setHasSession(false);
      }
    })();

    return () => {
      subscription.subscription.unsubscribe();
    };
  }, []);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    const { error: updateError } = await supabaseBrowser().auth.updateUser({ password });
    setBusy(false);
    if (updateError) {
      setError(updateError.message);
      return;
    }
    router.push("/dashboard");
    router.refresh();
  };

  if (hasSession === false) {
    return (
      <div className="mx-auto max-w-md px-6 py-16">
        <h1 className="font-display text-4xl">Link expired</h1>
        <p className="mt-2 text-neutral-400">
          Open the newest reset link from your email, or request another one.
        </p>
        <Button className="mt-6" asChild>
          <Link href="/forgot-password">Request a new link</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-md rounded-2xl border border-[#E5E7EB] bg-white p-8 shadow-sm">
      <h1 className="font-display text-4xl">Set a new password</h1>
      <form onSubmit={submit} className="mt-8 space-y-4">
        <label className="block">
          <span className="text-sm text-neutral-400">New password (8+ characters)</span>
          <input
            type="password" required minLength={8} autoComplete="new-password" value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="mt-1 w-full rounded-xl border border-[#D1D5DB] bg-white px-4 py-3 text-[#111827] outline-none focus:border-accent"
          />
        </label>
        {error && <p role="alert" className="text-sm text-red-300">{error}</p>}
        <Button size="lg" className="w-full" disabled={busy || hasSession !== true}>
          {busy ? "Saving…" : "Save password"}
        </Button>
      </form>
    </div>
  );
}
