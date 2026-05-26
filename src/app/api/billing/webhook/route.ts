import { createHmac, timingSafeEqual } from "crypto";
import { NextResponse } from "next/server";
import { getPlanById, PAID_PLAN_IDS, type BillingPlanId } from "@/lib/billing/plans";
import { getStripePriceId, getStripeSecretKey, getStripeWebhookSecret } from "@/lib/env";
import { createAdminClient } from "@/lib/supabase/admin";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type StripeRecord = Record<string, unknown>;

export async function POST(request: Request) {
  const stripeSecretKey = getStripeSecretKey();
  const webhookSecret = getStripeWebhookSecret();
  const signature = request.headers.get("stripe-signature");
  const rawBody = await request.text();

  if (!stripeSecretKey || !webhookSecret) {
    return NextResponse.json({ error: "Stripe webhook non configurato." }, { status: 503 });
  }

  if (!signature || !verifyStripeSignature(rawBody, signature, webhookSecret)) {
    return NextResponse.json({ error: "Firma Stripe non valida." }, { status: 400 });
  }

  const event = JSON.parse(rawBody) as { type?: string; data?: { object?: StripeRecord } };
  const object = event.data?.object;

  if (!object) {
    return NextResponse.json({ received: true });
  }

  if (event.type === "checkout.session.completed") {
    await handleCheckoutCompleted(object, stripeSecretKey);
  }

  if (event.type === "customer.subscription.updated" || event.type === "customer.subscription.deleted") {
    await handleSubscriptionChanged(object);
  }

  return NextResponse.json({ received: true });
}

async function handleCheckoutCompleted(session: StripeRecord, stripeSecretKey: string) {
  const subscriptionId = stringValue(session.subscription);
  const metadata = recordValue(session.metadata);
  const userId = stringValue(metadata.user_id) || stringValue(session.client_reference_id);
  const fallbackPlanId = stringValue(metadata.plan_id) as BillingPlanId | "";

  if (!subscriptionId || !userId) {
    return;
  }

  const subscription = await fetchStripeSubscription(subscriptionId, stripeSecretKey);
  await upsertSubscription(subscription, userId, fallbackPlanId || null);
}

async function handleSubscriptionChanged(subscription: StripeRecord) {
  const subscriptionId = stringValue(subscription.id);
  const metadata = recordValue(subscription.metadata);
  let userId = stringValue(metadata.user_id);

  if (!userId && subscriptionId) {
    const { data } = await createAdminClient()
      .from("subscriptions")
      .select("user_id")
      .eq("provider", "stripe")
      .eq("provider_subscription_id", subscriptionId)
      .maybeSingle();
    userId = data?.user_id ?? "";
  }

  if (!userId) {
    return;
  }

  await upsertSubscription(subscription, userId, stringValue(metadata.plan_id) as BillingPlanId | "");
}

async function fetchStripeSubscription(subscriptionId: string, stripeSecretKey: string) {
  const response = await fetch(`https://api.stripe.com/v1/subscriptions/${subscriptionId}`, {
    headers: {
      Authorization: `Bearer ${stripeSecretKey}`,
    },
  });

  const payload = (await response.json()) as StripeRecord;

  if (!response.ok) {
    throw new Error(stringValue(recordValue(payload.error).message) || "Impossibile leggere subscription Stripe.");
  }

  return payload;
}

async function upsertSubscription(subscription: StripeRecord, userId: string, fallbackPlanId: BillingPlanId | "" | null) {
  const subscriptionId = stringValue(subscription.id);
  const customerId = stringValue(subscription.customer);
  const priceId = extractPriceId(subscription);
  const planId = getPlanIdForPrice(priceId) ?? (fallbackPlanId && getPlanById(fallbackPlanId).id);

  if (!subscriptionId || !planId || planId === "trial") {
    return;
  }

  const plan = getPlanById(planId);
  const periodStart = secondsToIso(numberValue(subscription.current_period_start) ?? Date.now() / 1000) ?? new Date().toISOString();
  const periodEnd =
    secondsToIso(numberValue(subscription.current_period_end)) ??
    addMonthsIso(new Date(periodStart), plan.durationMonths);
  const status = normalizeStripeStatus(stringValue(subscription.status));

  const { error } = await createAdminClient().from("subscriptions").upsert(
    {
      user_id: userId,
      plan_id: planId,
      status,
      current_period_start: periodStart,
      current_period_end: periodEnd,
      provider: "stripe",
      provider_customer_id: customerId || null,
      provider_subscription_id: subscriptionId,
      updated_at: new Date().toISOString(),
    },
    { onConflict: "provider,provider_subscription_id" },
  );

  if (error) {
    throw new Error(error.message);
  }
}

function verifyStripeSignature(rawBody: string, signature: string, secret: string) {
  const parts = Object.fromEntries(
    signature.split(",").map((part) => {
      const [key, value] = part.split("=");
      return [key, value];
    }),
  );
  const timestamp = parts.t;
  const signed = parts.v1;

  if (!timestamp || !signed) {
    return false;
  }

  const expected = createHmac("sha256", secret).update(`${timestamp}.${rawBody}`).digest("hex");
  const expectedBuffer = Buffer.from(expected);
  const signedBuffer = Buffer.from(signed);

  return expectedBuffer.length === signedBuffer.length && timingSafeEqual(expectedBuffer, signedBuffer);
}

function extractPriceId(subscription: StripeRecord) {
  const items = recordValue(subscription.items);
  const data = arrayValue(items.data);
  const firstItem = recordValue(data[0]);
  const price = recordValue(firstItem.price);
  return stringValue(price.id);
}

function getPlanIdForPrice(priceId: string) {
  return PAID_PLAN_IDS.find((planId) => getStripePriceId(planId) === priceId) ?? null;
}

function normalizeStripeStatus(status: string) {
  if (status === "trialing") {
    return "trialing";
  }

  if (status === "active") {
    return "active";
  }

  if (status === "past_due" || status === "unpaid" || status === "incomplete") {
    return "past_due";
  }

  return "canceled";
}

function secondsToIso(seconds: number | null | undefined) {
  if (!seconds) {
    return null;
  }

  return new Date(seconds * 1000).toISOString();
}

function addMonthsIso(date: Date, months: number) {
  const next = new Date(date);
  next.setMonth(next.getMonth() + months);
  return next.toISOString();
}

function stringValue(value: unknown) {
  return typeof value === "string" ? value : "";
}

function numberValue(value: unknown) {
  return typeof value === "number" ? value : null;
}

function recordValue(value: unknown): StripeRecord {
  return value && typeof value === "object" && !Array.isArray(value) ? (value as StripeRecord) : {};
}

function arrayValue(value: unknown) {
  return Array.isArray(value) ? value : [];
}
