"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getPlanById, PAID_PLAN_IDS, type BillingPlanId } from "@/lib/billing/plans";
import { getStripeSecretKey } from "@/lib/env";
import { createAdminClient } from "@/lib/supabase/admin";
import { isMissingBillingTable } from "@/services/ai-usage";
import { requireAdmin } from "@/services/admin-auth";

export async function grantSubscription(formData: FormData) {
  await requireAdmin();

  const userId = String(formData.get("user_id") ?? "");
  const planId = String(formData.get("plan_id") ?? "") as BillingPlanId;

  if (!userId || !PAID_PLAN_IDS.includes(planId as Exclude<BillingPlanId, "trial">)) {
    return;
  }

  const supabase = createAdminClient();
  const now = new Date();
  const plan = getPlanById(planId);
  const periodEnd = new Date(now);
  periodEnd.setMonth(periodEnd.getMonth() + plan.durationMonths);

  await supabase
    .from("subscriptions")
    .update({
      status: "expired",
      updated_at: now.toISOString(),
    })
    .eq("user_id", userId)
    .in("status", ["trialing", "active"]);

  const { error } = await supabase.from("subscriptions").insert({
    user_id: userId,
    plan_id: plan.id,
    status: "active",
    current_period_start: now.toISOString(),
    current_period_end: periodEnd.toISOString(),
    provider: "manual",
    provider_customer_id: null,
    provider_subscription_id: null,
  });

  if (error) {
    if (isMissingBillingTable(error)) {
      await writeManualAuthSubscription(userId, plan.id, now.toISOString(), periodEnd.toISOString());
      revalidatePath("/dashboard/admin");
      revalidatePath("/dashboard/billing");
      revalidatePath("/dashboard/avatar");
      return;
    }

    redirect(`/dashboard/admin?error=${encodeURIComponent(error.message)}`);
  }

  revalidatePath("/dashboard/admin");
}

export async function cancelSubscription(formData: FormData) {
  await requireAdmin();

  const subscriptionId = String(formData.get("subscription_id") ?? "");

  if (!subscriptionId) {
    return;
  }

  if (subscriptionId.startsWith("manual-auth:")) {
    await cancelManualAuthSubscription(subscriptionId.replace("manual-auth:", ""));
    revalidatePath("/dashboard/admin");
    revalidatePath("/dashboard/billing");
    revalidatePath("/dashboard/avatar");
    return;
  }

  const supabase = createAdminClient();
  const { data: subscription, error: readError } = await supabase
    .from("subscriptions")
    .select("id,provider,provider_subscription_id")
    .eq("id", subscriptionId)
    .maybeSingle();

  if (readError || !subscription) {
    redirect(`/dashboard/admin?error=${encodeURIComponent(readError?.message ?? "Abbonamento non trovato.")}`);
  }

  if (subscription.provider === "stripe" && subscription.provider_subscription_id) {
    await cancelStripeSubscription(subscription.provider_subscription_id);
  }

  const { error } = await supabase
    .from("subscriptions")
    .update({
      status: "canceled",
      updated_at: new Date().toISOString(),
    })
    .eq("id", subscriptionId);

  if (error) {
    redirect(`/dashboard/admin?error=${encodeURIComponent(error.message)}`);
  }

  revalidatePath("/dashboard/admin");
}

async function cancelStripeSubscription(subscriptionId: string) {
  const stripeSecretKey = getStripeSecretKey();

  if (!stripeSecretKey) {
    redirect(`/dashboard/admin?error=${encodeURIComponent("Stripe non configurato: impossibile cancellare l'abbonamento remoto.")}`);
  }

  const response = await fetch(`https://api.stripe.com/v1/subscriptions/${subscriptionId}`, {
    method: "DELETE",
    headers: {
      Authorization: `Bearer ${stripeSecretKey}`,
    },
  });
  const payload = (await response.json().catch(() => null)) as { error?: { message?: string } } | null;

  if (!response.ok) {
    redirect(`/dashboard/admin?error=${encodeURIComponent(payload?.error?.message ?? "Stripe non ha cancellato l'abbonamento.")}`);
  }
}

async function writeManualAuthSubscription(
  userId: string,
  planId: BillingPlanId,
  startsAt: string,
  endsAt: string,
) {
  const supabase = createAdminClient();
  const { data, error } = await supabase.auth.admin.getUserById(userId);

  if (error) {
    redirect(`/dashboard/admin?error=${encodeURIComponent(error.message)}`);
  }

  const currentMetadata = data.user?.app_metadata ?? {};
  const { error: updateError } = await supabase.auth.admin.updateUserById(userId, {
    app_metadata: {
      ...currentMetadata,
      studybuddy_subscription: {
        plan_id: planId,
        status: "active",
        current_period_start: startsAt,
        current_period_end: endsAt,
        provider: "manual-auth",
      },
    },
  });

  if (updateError) {
    redirect(`/dashboard/admin?error=${encodeURIComponent(updateError.message)}`);
  }
}

async function cancelManualAuthSubscription(userId: string) {
  const supabase = createAdminClient();
  const { data, error } = await supabase.auth.admin.getUserById(userId);

  if (error) {
    redirect(`/dashboard/admin?error=${encodeURIComponent(error.message)}`);
  }

  const currentMetadata = data.user?.app_metadata ?? {};
  const { error: updateError } = await supabase.auth.admin.updateUserById(userId, {
    app_metadata: {
      ...currentMetadata,
      studybuddy_subscription: {
        ...(typeof currentMetadata.studybuddy_subscription === "object" ? currentMetadata.studybuddy_subscription : {}),
        status: "canceled",
      },
    },
  });

  if (updateError) {
    redirect(`/dashboard/admin?error=${encodeURIComponent(updateError.message)}`);
  }
}
