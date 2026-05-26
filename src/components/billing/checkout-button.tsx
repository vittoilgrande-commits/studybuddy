"use client";

import { useState } from "react";
import { ArrowRight, Loader2 } from "lucide-react";
import { PremiumButton } from "@/components/premium/premium-button";
import type { BillingPlanId } from "@/lib/billing/plans";

export function CheckoutButton({
  planId,
  label,
  disabled = false,
}: {
  planId: Exclude<BillingPlanId, "trial">;
  label: string;
  disabled?: boolean;
}) {
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  async function startCheckout() {
    setIsLoading(true);
    setError(null);

    try {
      const response = await fetch("/api/billing/checkout", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ planId }),
      });
      const payload = (await response.json().catch(() => null)) as { url?: string; error?: string } | null;

      if (!response.ok || !payload?.url) {
        throw new Error(payload?.error ?? "Checkout non disponibile.");
      }

      window.location.href = payload.url;
    } catch (checkoutError) {
      setError(checkoutError instanceof Error ? checkoutError.message : "Checkout non disponibile.");
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <div className="space-y-2">
      <PremiumButton className="w-full" size="lg" onClick={startCheckout} disabled={disabled || isLoading}>
        {isLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <ArrowRight className="h-4 w-4" />}
        {label}
      </PremiumButton>
      {error ? <p className="text-sm text-[#d34235]">{error}</p> : null}
    </div>
  );
}
