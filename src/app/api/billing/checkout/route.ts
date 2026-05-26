import { NextResponse } from "next/server";
import type { BillingPlanId } from "@/lib/billing/plans";
import { getAppUrl, getStripePriceId, getStripeSecretKey } from "@/lib/env";
import { createClient } from "@/lib/supabase/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const supabase = await createClient();
  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError || !user) {
    return NextResponse.json({ error: "Devi accedere per scegliere un piano." }, { status: 401 });
  }

  const body = (await request.json().catch(() => null)) as { planId?: BillingPlanId } | null;
  const planId = body?.planId;

  if (!isPaidPlanId(planId)) {
    return NextResponse.json({ error: "Piano non valido." }, { status: 400 });
  }

  const stripeSecretKey = getStripeSecretKey();
  const priceId = getStripePriceId(planId);

  if (!stripeSecretKey || !priceId) {
    return NextResponse.json(
      {
        error: "Checkout momentaneamente non attivo. Riprova piu tardi o contatta il supporto.",
        code: "billing_not_configured",
      },
      { status: 503 },
    );
  }

  const origin = request.headers.get("origin") ?? getAppUrl();
  const params = new URLSearchParams({
    mode: "subscription",
    "line_items[0][price]": priceId,
    "line_items[0][quantity]": "1",
    success_url: `${origin}/dashboard/billing?checkout=success`,
    cancel_url: `${origin}/dashboard/billing?checkout=cancelled`,
    client_reference_id: user.id,
    "metadata[user_id]": user.id,
    "metadata[plan_id]": planId,
    "subscription_data[metadata][user_id]": user.id,
    "subscription_data[metadata][plan_id]": planId,
    allow_promotion_codes: "true",
  });

  if (user.email) {
    params.set("customer_email", user.email);
  }

  const response = await fetch("https://api.stripe.com/v1/checkout/sessions", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${stripeSecretKey}`,
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: params,
  });

  const payload = (await response.json().catch(() => null)) as { url?: string; error?: { message?: string } } | null;

  if (!response.ok || !payload?.url) {
    return NextResponse.json(
      { error: payload?.error?.message ?? "Stripe checkout non disponibile." },
      { status: response.status || 502 },
    );
  }

  return NextResponse.json({ url: payload.url });
}

function isPaidPlanId(planId: BillingPlanId | undefined): planId is Exclude<BillingPlanId, "trial"> {
  return planId === "monthly" || planId === "quarterly" || planId === "annual";
}
