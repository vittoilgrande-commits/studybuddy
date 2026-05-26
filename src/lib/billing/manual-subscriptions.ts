import type { BillingPlanId } from "@/lib/billing/plans";

export interface ManualSubscriptionMetadata {
  plan_id: BillingPlanId;
  status: "active" | "canceled";
  current_period_start: string;
  current_period_end: string;
  provider: "manual-auth";
}

export function readManualSubscriptionMetadata(appMetadata: unknown): ManualSubscriptionMetadata | null {
  if (!appMetadata || typeof appMetadata !== "object") {
    return null;
  }

  const record = appMetadata as { studybuddy_subscription?: Partial<ManualSubscriptionMetadata> };
  const subscription = record.studybuddy_subscription;

  if (
    !subscription ||
    subscription.provider !== "manual-auth" ||
    subscription.status !== "active" ||
    typeof subscription.plan_id !== "string" ||
    typeof subscription.current_period_start !== "string" ||
    typeof subscription.current_period_end !== "string"
  ) {
    return null;
  }

  return {
    plan_id: subscription.plan_id as BillingPlanId,
    status: subscription.status,
    current_period_start: subscription.current_period_start,
    current_period_end: subscription.current_period_end,
    provider: "manual-auth",
  };
}

export function isManualSubscriptionActive(subscription: ManualSubscriptionMetadata | null, now = new Date()) {
  if (!subscription) {
    return false;
  }

  return new Date(subscription.current_period_start) <= now && new Date(subscription.current_period_end) >= now;
}
