import { verifySignature, transitionForEvent, type PlanId } from "@mathpipe/billing";
import { API_VERSION, newRequestId } from "@mathpipe/shared";
import { startRequest, logEvent } from "@mathpipe/observability";
import { apiError } from "@/lib/api";
import { getD1 } from "@/lib/d1";
import {
  activeSubscription,
  billingEventSeen,
  insertAdminEvent,
  insertBillingEvent,
  insertSubscription,
  updateSubscription,
} from "@/lib/repo";

export const runtime = "nodejs";

export async function POST(req: Request) {
  const requestId = newRequestId();
  const ctx = startRequest(requestId);
  const secret = process.env.DODO_WEBHOOK_SECRET ?? "";
  if (!secret) {
    return apiError("AUTH_NOT_CONFIGURED", "Billing webhooks are not configured yet.", requestId);
  }

  const rawBody = await req.text();
  const verified = verifySignature(
    rawBody,
    {
      id: req.headers.get("webhook-id") ?? "",
      signature: req.headers.get("webhook-signature") ?? "",
      timestamp: req.headers.get("webhook-timestamp") ?? "",
    },
    secret,
  );
  if (!verified.ok) {
    logEvent(ctx, "webhook_rejected", { failure: verified.failure });
    return apiError("INVALID_INPUT", "Invalid webhook signature.", requestId, undefined, 403);
  }

  let event: { id?: string; type?: string; data?: Record<string, unknown> };
  try {
    event = JSON.parse(rawBody);
  } catch {
    return apiError("INVALID_INPUT", "Webhook body must be JSON.", requestId);
  }
  const eventId = req.headers.get("webhook-id") ?? event.id ?? "";
  const eventType = event.type ?? "";
  if (!eventId || !eventType) {
    return apiError("INVALID_INPUT", "Webhook event is missing id or type.", requestId);
  }

  if ((await getD1()) === null) {
    logEvent(ctx, "webhook_parked", { eventId, eventType });
    return apiError("INTERNAL", "Database unavailable.", requestId, undefined, 500);
  }

  const seen = await billingEventSeen(eventId);
  if (seen) {
    logEvent(ctx, "webhook_duplicate", { eventId });
    return Response.json({ apiVersion: API_VERSION, received: true, duplicate: true });
  }

  const meta = (event.data?.metadata ?? null) as Record<string, unknown> | null;
  const planHint = (meta?.plan ?? event.data?.plan ?? event.data?.metadata_plan ?? null) as PlanId | null;
  const transition = transitionForEvent(eventType, planHint);
  const userId = (meta?.user_id ?? event.data?.user_id ?? event.data?.customer_id) as string | undefined;

  try {
    await insertBillingEvent({
      provider: "dodo",
      eventId,
      type: eventType,
      userId: userId ?? null,
      payload: event,
    });
  } catch {
    if (await billingEventSeen(eventId)) {
      return Response.json({ apiVersion: API_VERSION, received: true, duplicate: true });
    }
    logEvent(ctx, "webhook_persist_failed", { eventId });
    return apiError("INTERNAL", "Could not record billing event.", requestId);
  }

  if (!transition.noop && userId) {
    const sub = await activeSubscription(userId);
    if (sub && (transition.status !== "active" || sub.plan_id !== transition.plan)) {
      const patch: { status: string; plan_id?: string } = { status: transition.status };
      if (transition.status === "active") patch.plan_id = transition.plan;
      await updateSubscription(sub.id, patch);
    } else if (!sub && transition.status === "active") {
      await insertSubscription(userId, transition.plan);
    }
    await insertAdminEvent({
      actor: "billing-webhook",
      action: `entitlement:${eventType}`,
      target: userId,
      detail: { eventId, plan: transition.plan, status: transition.status },
    });
  }

  logEvent(ctx, "webhook_applied", { eventId, eventType });
  return Response.json({ apiVersion: API_VERSION, received: true });
}
