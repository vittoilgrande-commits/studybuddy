import { redirect } from "next/navigation";
import { Check, CreditCard, Gauge, Lock, Sparkles, WalletCards, Zap } from "lucide-react";
import { CheckoutButton } from "@/components/billing/checkout-button";
import { PremiumPanel } from "@/components/premium/premium-panel";
import {
  CREDIT_COSTS,
  formatCredits,
  formatCurrency,
  estimateUsedCredits,
  PAID_PLAN_IDS,
  PLAN_CATALOG,
} from "@/lib/billing/plans";
import { createClient } from "@/lib/supabase/server";
import { getUserBillingStatus } from "@/services/ai-usage";

export const dynamic = "force-dynamic";

export default async function BillingPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const status = await getUserBillingStatus(user.id);
  const usedCredits = estimateUsedCredits(status.plan, status.usedAiBudgetCents);
  const remainingCredits = Math.max(0, status.plan.credits - usedCredits);
  const usagePercent = Math.min(100, Math.round((usedCredits / Math.max(1, status.plan.credits)) * 100));

  return (
    <section className="relative min-h-[calc(100vh-7rem)] overflow-hidden rounded-[1.55rem] bg-[#f8f0e9] p-5 shadow-[0_28px_80px_rgba(77,61,47,0.12)] sm:p-7">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_8%,rgba(255,255,255,0.92),transparent_30%),radial-gradient(circle_at_78%_12%,rgba(180,157,255,0.35),transparent_34%),radial-gradient(circle_at_45%_100%,rgba(86,190,145,0.16),transparent_30%)]" />

      <div className="relative grid gap-6 xl:grid-cols-[1fr_23rem]">
        <div>
          <div className="mb-7 flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="flex items-center gap-2 text-sm font-medium text-[#7c5cff]">
                <WalletCards className="h-4 w-4" />
                Abbonamento e crediti
              </p>
              <h1 className="mt-2 max-w-3xl text-3xl font-semibold tracking-normal sm:text-4xl">
                Scegli quanta energia vuoi dare al tuo StudyBuddy.
              </h1>
              <p className="mt-3 max-w-2xl text-[#6a5d54]">
                Ogni piano include crediti mensili o periodici per chat, materiali, quiz, flashcard e voce.
                Sai sempre quante interazioni AI hai incluse e quando conviene fare upgrade.
              </p>
            </div>
          </div>

          <div className="grid gap-4 lg:grid-cols-3">
            {PAID_PLAN_IDS.map((planId) => {
              const plan = PLAN_CATALOG[planId];
              const isActive = status.planId === plan.id;
              const ctaLabel =
                plan.id === "monthly" ? "Scegli mensile" : plan.id === "quarterly" ? "Scegli 3 mesi" : "Scegli annuale";

              return (
                <PremiumPanel
                  key={plan.id}
                  className={[
                    "relative flex min-h-[35rem] flex-col p-5",
                    plan.recommended ? "border-[#8a70ff]/45 shadow-[0_28px_70px_rgba(124,92,255,0.18)]" : "",
                    isActive ? "ring-2 ring-[#54c98b]" : "",
                  ].join(" ")}
                >
                  {plan.recommended ? (
                    <div className="absolute right-5 top-5 rounded-full bg-[#7c5cff] px-3 py-1 text-xs font-semibold text-white">
                      Consigliato
                    </div>
                  ) : null}
                  <div className="flex h-12 w-12 items-center justify-center rounded-[1rem] bg-[#eee3ff] text-[#6b55e7]">
                    <Sparkles className="h-5 w-5" />
                  </div>
                  <h2 className="mt-5 text-2xl font-semibold">{plan.name}</h2>
                  <p className="mt-2 min-h-12 text-sm text-[#6a5d54]">{plan.tagline}</p>

                  <div className="mt-5 flex items-end gap-2">
                    <span className="text-4xl font-semibold">{formatCurrency(plan.priceCents)}</span>
                    <span className="pb-1 text-sm text-muted-foreground">/ {plan.intervalLabel}</span>
                  </div>

                  <div className="mt-5 rounded-[1.2rem] bg-white/62 p-4">
                    <p className="text-sm text-muted-foreground">Crediti inclusi</p>
                    <p className="mt-1 text-3xl font-semibold text-[#241f1b]">{formatCredits(plan.credits)}</p>
                    <p className="mt-2 text-sm text-[#6a5d54]">
                      I crediti si rinnovano a ogni periodo e vengono consumati solo quando usi funzioni AI.
                    </p>
                  </div>

                  <ul className="mt-5 space-y-2 text-sm text-[#4b423c]">
                    <Feature>Chat contestuale con i tuoi materiali</Feature>
                    <Feature>{plan.quotas.materials.toLocaleString("it-IT")} materiali indicizzabili</Feature>
                    <Feature>{plan.quotas.quizGenerations.toLocaleString("it-IT")} generazioni quiz</Feature>
                    <Feature>{plan.quotas.flashcardGenerations.toLocaleString("it-IT")} set flashcard</Feature>
                    <Feature>{Math.round(plan.quotas.sttSeconds / 60)} minuti di trascrizione voce</Feature>
                    <Feature>{plan.quotas.realtimeMinutes} minuti di sessioni vocali realtime</Feature>
                  </ul>

                  <div className="mt-auto pt-6">
                    <div className="mb-3 flex items-center gap-2 rounded-full bg-[#e7f8ef] px-3 py-2 text-xs font-semibold text-[#27784d]">
                      <Lock className="h-4 w-4" />
                      Limite crediti protetto: niente extra automatici
                    </div>
                    <CheckoutButton
                      planId={planId}
                      label={isActive ? "Piano attivo" : ctaLabel}
                      disabled={isActive}
                    />
                  </div>
                </PremiumPanel>
              );
            })}
          </div>
        </div>

        <aside className="space-y-5">
          <PremiumPanel className="p-5">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Piano corrente</p>
                <h2 className="mt-1 text-2xl font-semibold">{status.plan.name}</h2>
              </div>
              <CreditCard className="h-6 w-6 text-[#7c5cff]" />
            </div>
            <div className="mt-5 rounded-[1.15rem] bg-white/62 p-4">
              <div className="mb-2 flex items-center justify-between text-sm">
                <span>Crediti usati</span>
                <span className="font-semibold">
                  {formatCredits(usedCredits)} / {formatCredits(status.plan.credits)}
                </span>
              </div>
              <div className="h-3 overflow-hidden rounded-full bg-[#e5dcd4]">
                <div className="h-full rounded-full bg-[#7c5cff]" style={{ width: `${Math.max(2, usagePercent)}%` }} />
              </div>
              <p className="mt-3 text-sm text-[#6a5d54]">
                Rimangono {formatCredits(remainingCredits)} crediti fino al rinnovo del {new Date(status.currentPeriodEnd).toLocaleDateString("it-IT")}.
              </p>
            </div>
          </PremiumPanel>

          <PremiumPanel className="p-5">
            <p className="flex items-center gap-2 text-sm font-semibold text-[#7c5cff]">
              <Zap className="h-4 w-4" />
              Quanto consuma una funzione
            </p>
            <div className="mt-4 space-y-3 text-sm">
              <CreditLine label="Messaggio chat" value={CREDIT_COSTS.chatMessage} />
              <CreditLine label="Caricamento materiale" value={CREDIT_COSTS.materialUpload} />
              <CreditLine label="Quiz generato" value={CREDIT_COSTS.quizGeneration} />
              <CreditLine label="Set flashcard" value={CREDIT_COSTS.flashcardSet} />
              <CreditLine label="Turno esame orale" value={CREDIT_COSTS.oralExamTurn} />
              <CreditLine label="Voce, 1 minuto" value={CREDIT_COSTS.voiceMinute} />
              <CreditLine label="Realtime, 1 minuto" value={CREDIT_COSTS.realtimeMinute} />
            </div>
          </PremiumPanel>

          <PremiumPanel className="p-5">
            <p className="flex items-center gap-2 text-sm font-semibold text-[#7c5cff]">
              <Gauge className="h-4 w-4" />
              Controllo automatico
            </p>
            <p className="mt-3 text-sm leading-6 text-[#5d514a]">
              Quando i crediti finiscono, StudyBuddy blocca nuove generazioni AI e ti propone un upgrade. Le pagine,
              i materiali salvati e gli strumenti non-AI restano sempre accessibili.
            </p>
          </PremiumPanel>
        </aside>
      </div>
    </section>
  );
}

function CreditLine({ label, value }: { label: string; value: number }) {
  return (
    <div className="flex items-center justify-between rounded-[1rem] bg-white/58 px-4 py-3">
      <span className="text-[#6a5d54]">{label}</span>
      <span className="font-semibold">{value} crediti</span>
    </div>
  );
}

function Feature({ children }: { children: React.ReactNode }) {
  return (
    <li className="flex items-start gap-2">
      <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#54c98b]" />
      <span>{children}</span>
    </li>
  );
}
