"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { supabaseBrowser } from "@/lib/supabase-client";

export default function SignupPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);

  useEffect(() => {
    supabaseBrowser()
      .auth.getSession()
      .then(({ data }) => {
        if (data.session) {
          router.replace("/dashboard");
        }
      });
  }, [router]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    const appUrl = window.location.origin;
    const { data, error } = await supabaseBrowser().auth.signUp({
      email,
      password,
      options: { emailRedirectTo: `${appUrl}/auth/callback` },
    });
    setBusy(false);
    if (error) {
      setError(error.message);
      return;
    }
    if (data.user && Array.isArray(data.user.identities) && data.user.identities.length === 0) {
      setError("An account with this email already exists. Please sign in or reset your password.");
      return;
    }
    if (data.session) {
      router.push("/dashboard");
      router.refresh();
    } else {
      setSent(true);
    }
  };

  return (
    <div className="mx-auto max-w-md px-6 py-16">
      <div className="rounded-2xl border border-[#E5E7EB] bg-white p-8 shadow-sm">
        <h1 className="font-display text-4xl text-[#111827]">Create account</h1>
        <p className="mt-2 text-[#6B7280]">Free plan: 10 pages a month. No card required.</p>
        {sent ? (
          <p className="mt-8 rounded-xl border border-[#E5E7EB] bg-[#F9FAFB] p-4 text-sm text-[#111827]">
            Check your inbox to confirm your email, then sign in.
          </p>
        ) : (
          <form onSubmit={submit} className="mt-8 space-y-4">
            <label className="block">
              <span className="text-sm text-[#6B7280]">Email</span>
              <input
                type="email" required autoComplete="email" value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="mt-1 w-full rounded-xl border border-[#D1D5DB] bg-white px-4 py-3 text-[#111827] outline-none focus:border-accent"
              />
            </label>
            <label className="block">
              <span className="text-sm text-[#6B7280]">Password (8+ characters)</span>
              <input
                type="password" required minLength={8} autoComplete="new-password" value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="mt-1 w-full rounded-xl border border-[#D1D5DB] bg-white px-4 py-3 text-[#111827] outline-none focus:border-accent"
              />
            </label>
            {error && <p role="alert" className="text-sm text-red-600">{error}</p>}
            <Button size="lg" className="w-full" disabled={busy}>
              {busy ? "Creating…" : "Create free account"}
            </Button>
          </form>
        )}
      </div>
      <p className="mt-4 text-sm text-[#6B7280]">
        Have an account? <Link href="/login" className="text-accent hover:underline">Sign in</Link>
      </p>
    </div>
  );
}
