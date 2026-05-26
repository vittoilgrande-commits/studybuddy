import "server-only";
import { createAdminClient } from "@/lib/supabase/admin";
import {
  DEFAULT_PLAN_ID,
  getPlanById,
  getQuotaForOperation,
  type AiOperation,
  type BillingPlan,
  type BillingPlanId,
} from "@/lib/billing/plans";
import { isManualSubscriptionActive, readManualSubscriptionMetadata } from "@/lib/billing/manual-subscriptions";
import type { Json } from "@/types/database";

interface UsageEvent {
  operation: AiOperation;
  estimated_cost_cents: number;
  units: number;
}

export interface BillingStatus {
  plan: BillingPlan;
  planId: BillingPlanId;
  subscriptionId: string | null;
  currentPeriodStart: string;
  currentPeriodEnd: string;
  usedAiBudgetCents: number;
  remainingAiBudgetCents: number;
  operationUsage: Partial<Record<AiOperation, number>>;
}

export class AiBudgetError extends Error {
  readonly status = 402;
  readonly code = "ai_budget_exceeded";

  constructor(message: string) {
    super(message);
    this.name = "AiBudgetError";
  }
}

export async function getUserBillingStatus(userId: string): Promise<BillingStatus> {
  const supabase = createAdminClient();
  const subscription = await getActiveSubscription(userId);
  const plan = getPlanById(subscription?.plan_id ?? DEFAULT_PLAN_ID);
  const period = subscription
    ? {
        start: subscription.current_period_start,
        end: subscription.current_period_end,
      }
    : getCurrentCalendarPeriod();

  const usage = await getUsageEvents(userId, period.start, period.end);
  const usedAiBudgetCents = usage.reduce((sum, event) => sum + event.estimated_cost_cents, 0);
  const operationUsage = usage.reduce<Partial<Record<AiOperation, number>>>((accumulator, event) => {
    accumulator[event.operation] = (accumulator[event.operation] ?? 0) + event.units;
    return accumulator;
  }, {});

  return {
    plan,
    planId: plan.id,
    subscriptionId: subscription?.id ?? null,
    currentPeriodStart: period.start,
    currentPeriodEnd: period.end,
    usedAiBudgetCents,
    remainingAiBudgetCents: Math.max(0, plan.aiBudgetCents - usedAiBudgetCents),
    operationUsage,
  };

  async function getUsageEvents(userIdForUsage: string, startsAt: string, endsAt: string) {
    const { data, error } = await supabase
      .from("ai_usage_events")
      .select("operation,estimated_cost_cents,units")
      .eq("user_id", userIdForUsage)
      .gte("created_at", startsAt)
      .lt("created_at", endsAt);

    if (isMissingBillingTable(error)) {
      return [];
    }

    if (error) {
      throw new Error(error.message);
    }

    return ((data ?? []) as UsageEvent[]).filter((event) => isAiOperation(event.operation));
  }
}

export async function assertAiBudgetAvailable(
  userId: string,
  operation: AiOperation,
  estimatedCostCents: number,
  units = 1,
) {
  const status = await getUserBillingStatus(userId);
  const quota = getQuotaForOperation(status.plan, operation);
  const nextUnits = (status.operationUsage[operation] ?? 0) + units;

  if (nextUnits > quota) {
    throw new AiBudgetError(
      "Hai raggiunto il limite operativo del tuo piano per questa funzione. Apri Abbonamento per aumentare il budget.",
    );
  }

  if (status.usedAiBudgetCents + estimatedCostCents > status.plan.aiBudgetCents) {
    throw new AiBudgetError(
      "Hai terminato i crediti inclusi nel piano. Scegli un piano superiore o attendi il rinnovo per usare nuove funzioni AI.",
    );
  }

  return status;
}

export async function trackAiUsage(input: {
  userId: string;
  operation: AiOperation;
  estimatedCostCents: number;
  units?: number;
  metadata?: Json;
}) {
  const supabase = createAdminClient();
  const subscription = await getActiveSubscription(input.userId);
  const { error } = await supabase.from("ai_usage_events").insert({
    user_id: input.userId,
    subscription_id: subscription?.id ?? null,
    operation: input.operation,
    estimated_cost_cents: Math.max(0, Math.ceil(input.estimatedCostCents)),
    units: Math.max(1, Math.ceil(input.units ?? 1)),
    metadata: input.metadata ?? {},
  });

  if (isMissingBillingTable(error)) {
    return;
  }

  if (error) {
    throw new Error(error.message);
  }
}

async function getActiveSubscription(userId: string) {
  const { data, error } = await createAdminClient()
    .from("subscriptions")
    .select("id,plan_id,current_period_start,current_period_end,status")
    .eq("user_id", userId)
    .in("status", ["trialing", "active"])
    .lte("current_period_start", new Date().toISOString())
    .gte("current_period_end", new Date().toISOString())
    .order("current_period_end", { ascending: false })
    .limit(1)
    .maybeSingle();

  if (isMissingBillingTable(error)) {
    return getManualAuthSubscription(userId);
  }

  if (error) {
    throw new Error(error.message);
  }

  if (!data) {
    return null;
  }

  return {
    id: data.id,
    plan_id: data.plan_id as BillingPlanId,
    current_period_start: data.current_period_start,
    current_period_end: data.current_period_end,
    status: data.status,
  };
}

async function getManualAuthSubscription(userId: string) {
  const { data, error } = await createAdminClient().auth.admin.getUserById(userId);

  if (error) {
    return null;
  }

  const subscription = readManualSubscriptionMetadata(data.user?.app_metadata);

  if (!subscription || !isManualSubscriptionActive(subscription)) {
    return null;
  }

  return {
    id: `manual-auth:${userId}`,
    plan_id: subscription.plan_id,
    current_period_start: subscription.current_period_start,
    current_period_end: subscription.current_period_end,
    status: subscription.status,
  };
}

function getCurrentCalendarPeriod() {
  const now = new Date();
  const start = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1));
  const end = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() + 1, 1));

  return {
    start: start.toISOString(),
    end: end.toISOString(),
  };
}

export function isMissingBillingTable(error: unknown) {
  if (!error || typeof error !== "object") {
    return false;
  }

  const record = error as { code?: string; message?: string };
  return (
    record.code === "42P01" ||
    record.code === "PGRST205" ||
    record.message?.includes("Could not find the table") ||
    record.message?.includes("relation") === true
  );
}

function isAiOperation(value: string): value is AiOperation {
  return [
    "material_embedding",
    "material_ocr",
    "rag_retrieval",
    "chat_message",
    "quiz_generation",
    "flashcard_generation",
    "oral_exam_turn",
    "voice_stt",
    "voice_tts",
    "realtime_session",
  ].includes(value);
}
