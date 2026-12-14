"use client";

import { useEffect, useState, useCallback, useRef } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

export default function CheckoutSuccessPage() {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [planId, setPlanId] = useState("free");
  const [attempts, setAttempts] = useState(0);
  const router = useRouter();
  const maxAttempts = 15;
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  const checkStatus = useCallback(async () => {
    try {
      const res = await fetch("/api/v1/plans/quotas");
      if (!res.ok) throw new Error("Fetch failed");
      const data = await res.json();
      
      if (data.planId && data.planId !== "free") {
        setPlanId(data.planId);
        setLoading(false);
        if (timerRef.current) clearInterval(timerRef.current);
      } else {
        setAttempts((prev) => prev + 1);
      }
    } catch {
      setError(true);
      setLoading(false);
      if (timerRef.current) clearInterval(timerRef.current);
    }
  }, []);

  useEffect(() => {
    timerRef.current = setInterval(checkStatus, 2000);
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [checkStatus]);

  useEffect(() => {
    if (attempts >= maxAttempts) {
      setLoading(false);
      if (timerRef.current) clearInterval(timerRef.current);
    }
  }, [attempts]);

  if (loading) {
    return (
      <main className="flex flex-col items-center justify-center min-h-screen p-4 text-center">
        <h1 className="text-2xl font-bold">Confirming your payment...</h1>
        <p className="mt-2 text-muted-foreground">Waiting for the billing webhook to activate your plan.</p>
      </main>
    );
  }

  if (planId !== "free") {
    return (
      <main className="flex flex-col items-center justify-center min-h-screen p-4 text-center">
        <h1 className="text-2xl font-bold">Plan activated</h1>
        <p className="mt-2 text-muted-foreground">
          Your {planId} plan is active. You can start converting right away.
        </p>
        <div className="flex gap-4 mt-6">
          <Link href="/convert" className="px-4 py-2 bg-primary text-primary-foreground rounded-md">Start Converting</Link>
          <Link href="/dashboard/billing" className="px-4 py-2 border rounded-md">Billing</Link>
        </div>
      </main>
    );
  }

  return (
    <main className="flex flex-col items-center justify-center min-h-screen p-4 text-center">
      <h1 className="text-2xl font-bold">Payment received — still syncing</h1>
      <p className="mt-2 text-muted-foreground">
        If your internet dropped or the webhook is delayed, your payment is safe. 
        Check Dashboard → Billing or refresh this page in a moment.
      </p>
      <div className="flex gap-4 mt-6">
        <button onClick={() => router.refresh()} className="px-4 py-2 border rounded-md">Refresh status</button>
        <Link href="/dashboard/billing" className="px-4 py-2 border rounded-md">Dashboard → Billing</Link>
      </div>
    </main>
  );
}
