import { getD1 } from "@/lib/d1";
import { adminFeedback, adminProfiles } from "@/lib/repo";
import { AdminShell } from "../gate";

export const metadata = { title: "Admin · Feedback" };
export const dynamic = "force-dynamic";

export default async function AdminFeedbackPage() {
  let rows = [] as Array<{ id: string; user: string; job: string | null; rating: string; category: string | null; comment: string | null; created: string }>;
  const dbReady = (await getD1()) !== null;
  if (dbReady) {
    const [data, profiles] = await Promise.all([
      adminFeedback(100),
      adminProfiles(500),
    ]);
    const emailByProfile = new Map(
      profiles.filter((p) => p.email).map((p) => [p.id, p.email as string])
    );
    rows = data.map((r) => ({
      id: r.id,
      user: emailByProfile.get(r.user_id) ?? r.user_id.slice(0, 8),
      job: r.job_id ? r.job_id.slice(0, 8) : null,
      rating: r.rating !== null ? (r.rating ? "up" : "down") : "none",
      category: r.category ?? null,
      comment: r.comment ?? null,
      created: r.created_at,
    }));
  }

  return (
    <AdminShell>
      <div className="mx-auto max-w-6xl px-6 py-16">
        <h1 className="font-display text-4xl">Feedback</h1>
        <p className="mt-2 text-neutral-400">User-reported conversion issues and ratings.</p>
        <div className="mt-6 space-y-3">
          {rows.map((r) => (
            <div key={r.id} className="rounded-xl border border-white/10 p-4">
              <div className="flex items-center justify-between">
                <p className="font-medium">{r.user}</p>
                <span className="text-xs text-neutral-500">{r.rating}</span>
              </div>
              {r.job && <p className="mt-1 text-sm text-neutral-500">Job: {r.job}</p>}
              {r.category && <p className="mt-1 text-sm text-neutral-400">{r.category}</p>}
              {r.comment && <p className="mt-2 text-sm">{r.comment}</p>}
              <p className="mt-1 text-xs text-neutral-500">{new Date(r.created).toLocaleString()}</p>
            </div>
          ))}
          {rows.length === 0 && <p className="text-neutral-500">{dbReady ? "No feedback yet." : "Database not connected."}</p>}
        </div>
      </div>
    </AdminShell>
  );
}
