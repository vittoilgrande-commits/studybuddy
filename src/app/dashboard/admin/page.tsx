import { AlertTriangle, BarChart3, CreditCard, Database, Search, ShieldCheck, Users } from "lucide-react";
import { grantSubscription, cancelSubscription } from "@/app/dashboard/admin/actions";
import { PremiumPanel } from "@/components/premium/premium-panel";
import { Button } from "@/components/ui/button";
import { isManualSubscriptionActive, readManualSubscriptionMetadata } from "@/lib/billing/manual-subscriptions";
import { formatCurrency, getPlanById, PAID_PLAN_IDS, PLAN_CATALOG } from "@/lib/billing/plans";
import { createAdminClient } from "@/lib/supabase/admin";
import { requireAdmin } from "@/services/admin-auth";

export const dynamic = "force-dynamic";

type UserRow = {
  id: string;
  email: string;
  full_name: string | null;
  created_at: string;
};

type ProfileRow = {
  user_id: string;
  avatar_name: string | null;
  avatar_style: string;
  onboarding_completed: boolean;
};

type SubscriptionRow = {
  id: string;
  user_id: string;
  plan_id: string;
  status: string;
  current_period_end: string;
  provider: string;
};

export default async function AdminPage({
  searchParams,
}: {
  searchParams?: Promise<{ error?: string; q?: string; plan?: string }>;
}) {
  await requireAdmin();
  const params = await searchParams;
  const query = params?.q?.trim() ?? "";
  const planFilter = params?.plan?.trim() ?? "all";
  const supabase = createAdminClient();

  const [
    usersResult,
    profilesResult,
    subscriptionsResult,
    usageResult,
    materialsResult,
    sessionsResult,
    quizResult,
  ] = await Promise.all([
    supabase.from("users").select("id,email,full_name,created_at").order("created_at", { ascending: false }).limit(80),
    supabase.from("profiles").select("user_id,avatar_name,avatar_style,onboarding_completed"),
    supabase.from("subscriptions").select("id,user_id,plan_id,status,current_period_end,provider").order("current_period_end", { ascending: false }),
    supabase.from("ai_usage_events").select("estimated_cost_cents,operation,created_at"),
    supabase.from("materials").select("id", { count: "exact", head: true }),
    supabase.from("sessions").select("id", { count: "exact", head: true }),
    supabase.from("quiz_attempts").select("id", { count: "exact", head: true }),
  ]);

  const { data: authUsersResult } = await supabase.auth.admin.listUsers({ page: 1, perPage: 1000 });
  const authUsers = authUsersResult?.users ?? [];
  let users = (usersResult.data ?? []) as UserRow[];

  if (usersResult.error || users.length === 0) {
    users = authUsers.map((authUser) => ({
      id: authUser.id,
      email: authUser.email ?? "email non disponibile",
      full_name:
        typeof authUser.user_metadata?.full_name === "string"
          ? authUser.user_metadata.full_name
          : null,
      created_at: authUser.created_at ?? new Date().toISOString(),
    }));
  }

  const profiles = new Map((profilesResult.data ?? []).map((profile) => [(profile as ProfileRow).user_id, profile as ProfileRow]));
  let subscriptions = ((subscriptionsResult.data ?? []) as SubscriptionRow[]).filter(Boolean);
  const usageRows = (usageResult.data ?? []) as Array<{ estimated_cost_cents: number; operation: string; created_at: string }>;
  const usageTotal = usageRows.reduce((sum, row) => sum + row.estimated_cost_cents, 0);
  const missingBillingTables = Boolean(subscriptionsResult.error || usageResult.error);

  if (missingBillingTables) {
    subscriptions = authUsers.flatMap((authUser) => {
      const subscription = readManualSubscriptionMetadata(authUser.app_metadata);

      if (!subscription || !isManualSubscriptionActive(subscription)) {
        return [];
      }

      return [
        {
          id: `manual-auth:${authUser.id}`,
          user_id: authUser.id,
          plan_id: subscription.plan_id,
          status: subscription.status,
          current_period_end: subscription.current_period_end,
          provider: subscription.provider,
        },
      ];
    });
  }

  const activeSubscriptions = subscriptions.filter((subscription) => ["trialing", "active"].includes(subscription.status));
  const subscriptionByUser = new Map(activeSubscriptions.map((subscription) => [subscription.user_id, subscription]));
  users = users.filter((user) => {
    const profile = profiles.get(user.id);
    const subscription = subscriptionByUser.get(user.id);
    const matchesQuery =
      !query ||
      user.email.toLowerCase().includes(query.toLowerCase()) ||
      user.full_name?.toLowerCase().includes(query.toLowerCase()) ||
      profile?.avatar_name?.toLowerCase().includes(query.toLowerCase());
    const matchesPlan = planFilter === "all" || (subscription?.plan_id ?? "trial") === planFilter;

    return matchesQuery && matchesPlan;
  });
  const planCounts = activeSubscriptions.reduce<Record<string, number>>((accumulator, subscription) => {
    accumulator[subscription.plan_id] = (accumulator[subscription.plan_id] ?? 0) + 1;
    return accumulator;
  }, {});
  return (
    <section className="relative min-h-[calc(100vh-7rem)] overflow-hidden rounded-[1.55rem] bg-[#f7efe7] p-5 shadow-[0_28px_80px_rgba(77,61,47,0.12)] sm:p-7">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_16%_7%,rgba(255,255,255,0.9),transparent_30%),radial-gradient(circle_at_85%_18%,rgba(124,92,255,0.22),transparent_34%)]" />
      <div className="relative">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="flex items-center gap-2 text-sm font-semibold text-[#7c5cff]">
              <ShieldCheck className="h-4 w-4" />
              Pannello admin
            </p>
            <h1 className="mt-2 text-3xl font-semibold tracking-normal sm:text-4xl">Utenti, abbonamenti e costi.</h1>
            <p className="mt-2 max-w-2xl text-[#6a5d54]">
              Gestisci accessi premium, controlla consumo AI e verifica lo stato operativo del prodotto.
            </p>
          </div>
        </div>

        {params?.error ? (
          <PremiumPanel className="mb-5 border-[#f2994a]/45 bg-[#fff7ed]/80 p-4 text-sm text-[#9a4b14]">
            <AlertTriangle className="mr-2 inline h-4 w-4" />
            {params.error}
          </PremiumPanel>
        ) : null}

        {missingBillingTables ? (
          <PremiumPanel className="mb-5 border-[#f2994a]/45 bg-[#fff7ed]/80 p-4 text-sm text-[#9a4b14]">
            <AlertTriangle className="mr-2 inline h-4 w-4" />
            Tabelle billing non ancora applicate sul database remoto. L&apos;admin usa un fallback temporaneo su Supabase Auth; per il tracciamento completo esegui la migration
            `20260525121000_billing_usage_limits.sql` con password DB Supabase.
          </PremiumPanel>
        ) : null}

        <div className="grid gap-4 lg:grid-cols-4">
          <AdminMetric icon={Users} label="Utenti" value={users.length} />
          <AdminMetric icon={CreditCard} label="Abbonamenti attivi" value={activeSubscriptions.length} />
          <AdminMetric icon={Database} label="Materiali" value={materialsResult.count ?? 0} />
          <AdminMetric icon={BarChart3} label="Costo AI stimato" value={formatCurrency(usageTotal)} />
        </div>

        <div className="mt-5 grid gap-5 xl:grid-cols-[1fr_22rem]">
          <PremiumPanel className="overflow-hidden">
            <div className="border-b border-white/55 p-5">
              <div className="flex flex-col gap-4 xl:flex-row xl:items-end xl:justify-between">
                <div>
                  <h2 className="text-xl font-semibold">Lista utenti</h2>
                  <p className="mt-1 text-sm text-muted-foreground">Cerca, filtra e assegna manualmente un piano a utenti selezionati.</p>
                </div>
                <form className="grid gap-2 sm:grid-cols-[minmax(12rem,1fr)_11rem_auto]" action="/dashboard/admin">
                  <label className="relative">
                    <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8a7b70]" />
                    <input
                      name="q"
                      defaultValue={query}
                      placeholder="Cerca email o avatar..."
                      className="h-11 w-full rounded-full border border-white/60 bg-white/72 pl-9 pr-4 text-sm outline-none focus:ring-2 focus:ring-[#7c5cff]/25"
                    />
                  </label>
                  <select
                    name="plan"
                    defaultValue={planFilter}
                    className="h-11 rounded-full border border-white/60 bg-white/72 px-3 text-sm outline-none focus:ring-2 focus:ring-[#7c5cff]/25"
                  >
                    <option value="all">Tutti i piani</option>
                    <option value="trial">Trial</option>
                    {PAID_PLAN_IDS.map((planId) => (
                      <option key={planId} value={planId}>
                        {PLAN_CATALOG[planId].name}
                      </option>
                    ))}
                  </select>
                  <Button type="submit" className="h-11 rounded-full bg-[#7c5cff] px-5">
                    Filtra
                  </Button>
                </form>
              </div>
            </div>
            <div className="divide-y divide-white/55">
              {users.length > 0 ? users.map((user) => {
                const profile = profiles.get(user.id);
                const subscription = subscriptionByUser.get(user.id);
                const plan = getPlanById(subscription?.plan_id);

                return (
                  <div key={user.id} className="grid gap-4 p-5 lg:grid-cols-[1.2fr_0.9fr_1fr] lg:items-center">
                    <div>
                      <p className="font-semibold">{user.full_name || user.email}</p>
                      <p className="text-sm text-muted-foreground">{user.email}</p>
                      <p className="mt-1 text-xs text-[#7a6b61]">
                        Avatar: {profile?.avatar_name ?? "non impostato"} - {profile?.avatar_style ?? "n/d"}
                      </p>
                    </div>
                    <div className="rounded-[1rem] bg-white/58 p-3 text-sm">
                      <p className="font-semibold">{plan.name}</p>
                      <p className="text-muted-foreground">
                        {subscription ? `${subscription.status} - ${subscription.provider}` : "trial virtuale"}
                      </p>
                      {subscription ? (
                        <p className="text-xs text-muted-foreground">
                          scade {new Date(subscription.current_period_end).toLocaleDateString("it-IT")}
                        </p>
                      ) : null}
                    </div>
                    <div className="flex flex-col gap-2 sm:flex-row">
                      <form action={grantSubscription} className="flex flex-1 gap-2">
                        <input type="hidden" name="user_id" value={user.id} />
                        <select name="plan_id" className="h-10 min-w-0 flex-1 rounded-full border border-white/60 bg-white/70 px-3 text-sm">
                          {PAID_PLAN_IDS.map((planId) => (
                            <option key={planId} value={planId}>
                              {PLAN_CATALOG[planId].name}
                            </option>
                          ))}
                        </select>
                        <Button type="submit" className="rounded-full bg-[#7c5cff]">
                          Attiva
                        </Button>
                      </form>
                      {subscription ? (
                        <form action={cancelSubscription}>
                          <input type="hidden" name="subscription_id" value={subscription.id} />
                          <Button type="submit" variant="secondary" className="rounded-full bg-white/70">
                            Cancella
                          </Button>
                        </form>
                      ) : null}
                    </div>
                  </div>
                );
              }) : (
                <div className="p-8 text-center">
                  <p className="text-lg font-semibold">Nessun utente trovato</p>
                  <p className="mt-2 text-sm text-muted-foreground">Rimuovi filtri o cerca un indirizzo diverso.</p>
                </div>
              )}
            </div>
          </PremiumPanel>

          <aside className="space-y-5">
            <PremiumPanel className="p-5">
              <h2 className="text-xl font-semibold">Distribuzione piani</h2>
              <div className="mt-4 space-y-3">
                {Object.entries(PLAN_CATALOG).map(([planId, plan]) => (
                  <div key={planId}>
                    <div className="mb-1 flex items-center justify-between text-sm">
                      <span>{plan.name}</span>
                      <span className="font-semibold">{planCounts[planId] ?? 0}</span>
                    </div>
                    <div className="h-2 rounded-full bg-[#e4d9cf]">
                      <div
                        className="h-full rounded-full bg-[#7c5cff]"
                        style={{ width: `${Math.min(100, ((planCounts[planId] ?? 0) / Math.max(1, activeSubscriptions.length)) * 100)}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </PremiumPanel>

            <PremiumPanel className="p-5">
              <h2 className="text-xl font-semibold">Attivita</h2>
              <div className="mt-4 grid gap-3 text-sm">
                <PlanStat label="Sessioni" value={sessionsResult.count ?? 0} />
                <PlanStat label="Tentativi quiz" value={quizResult.count ?? 0} />
                <PlanStat label="Eventi AI tracciati" value={usageRows.length} />
              </div>
            </PremiumPanel>
          </aside>
        </div>
      </div>
    </section>
  );
}

function AdminMetric({
  icon: Icon,
  label,
  value,
}: {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  value: React.ReactNode;
}) {
  return (
    <PremiumPanel className="p-5">
      <Icon className="h-5 w-5 text-[#7c5cff]" />
      <p className="mt-4 text-sm text-muted-foreground">{label}</p>
      <p className="mt-1 text-3xl font-semibold">{value}</p>
    </PremiumPanel>
  );
}

function PlanStat({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between rounded-[1rem] bg-white/58 px-4 py-3">
      <span className="text-muted-foreground">{label}</span>
      <span className="font-semibold">{value}</span>
    </div>
  );
}
