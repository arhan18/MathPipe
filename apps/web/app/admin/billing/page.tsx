import { getD1 } from "@/lib/d1";
import { adminProfiles, adminSubscriptions } from "@/lib/repo";
import { AdminShell } from "../gate";

export const metadata = { title: "Admin · Billing" };
export const dynamic = "force-dynamic";

interface BillingRow {
  id: string;
  plan_id: string;
  status: string;
  period_end: string | null;
  emails: string[];
  provider_subscription_id: string | null;
}

export default async function AdminBillingPage() {
  const dbConfigured = (await getD1()) !== null;
  const rows: BillingRow[] = [];
  if (dbConfigured) {
    const [subs, profiles] = await Promise.all([
      adminSubscriptions(50),
      adminProfiles(500),
    ]);
    const emailByProfile = new Map(
      profiles.filter((p) => p.email).map((p) => [p.id, p.email as string]),
    );
    for (const s of subs) {
      rows.push({
        id: s.id,
        plan_id: s.plan_id,
        status: s.status,
        period_end: s.current_period_end,
        emails: [emailByProfile.get(s.user_id) ?? s.user_id.slice(0, 8)],
        provider_subscription_id: s.provider_subscription_id ?? null,
      });
    }
  }

  return (
    <AdminShell>
      <div className="mx-auto max-w-6xl px-6 py-16">
        <h1 className="font-display text-4xl">Billing</h1>
        <p className="mt-2 text-neutral-400">Active subscriptions: plan, status and expiry period.</p>
        <div className="mt-6 overflow-x-auto rounded-xl border border-white/10">
          <table className="w-full text-left text-sm">
            <thead className="text-neutral-400 border-b border-white/10">
              <tr><th className="px-4 py-3">User</th><th className="px-4 py-3">Plan</th><th className="px-4 py-3">Status</th><th className="px-4 py-3">Dodo sub</th><th className="px-4 py-3">Expires</th></tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.id} className="border-b border-white/10 last:border-0">
                  <td className="px-4 py-3 font-medium">{r.emails[0]}</td>
                  <td className="px-4 py-3">{r.plan_id}</td>
                  <td className="px-4 py-3">{r.status}</td>
                  <td className="px-4 py-3 font-mono text-xs">{r.provider_subscription_id ?? "—"}</td>
                  <td className="px-4 py-3">{r.period_end ? new Date(r.period_end).toLocaleDateString() : "—"}</td>
                </tr>
              ))}
              {rows.length === 0 && <tr><td className="px-4 py-6 text-neutral-500" colSpan={5}>{dbConfigured ? "No subscriptions yet" : "Database not connected."}</td></tr>}
            </tbody>
          </table>
        </div>
      </div>
    </AdminShell>
  );
}
