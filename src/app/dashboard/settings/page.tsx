import { redirect } from "next/navigation";
import { Mic, UserRound } from "lucide-react";
import { updateAvatarSettings, updateVoiceSettings } from "@/app/dashboard/settings/actions";
import { AvatarCustomizer } from "@/components/avatar/avatar-customizer";
import { EmptyState } from "@/components/layout/empty-state";
import { PageWrapper } from "@/components/layout/page-wrapper";
import { PremiumPanel } from "@/components/premium/premium-panel";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { PLAN_CATALOG } from "@/lib/billing/plans";
import { createClient } from "@/lib/supabase/server";
import { getUserBillingStatus } from "@/services/ai-usage";
import { syncProgression } from "@/services/progression";

export const dynamic = "force-dynamic";

const voices = ["nova", "alloy", "ash", "coral", "echo", "fable", "onyx", "sage", "shimmer", "verse"];

export default async function SettingsPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("avatar_name,avatar_personality,avatar_voice,avatar_style,avatar_outfit,avatar_accessory,avatar_room,avatar_palette,onboarding_completed,study_goal,difficulty_level")
    .eq("user_id", user.id)
    .maybeSingle();

  if (!profile) {
    return (
      <PageWrapper title="Impostazioni" description="Profilo, voce e compagno di studio.">
        <EmptyState
          icon={UserRound}
          title="Il profilo comparira dopo la registrazione"
          description="Supabase crea il profilo quando l'utente viene registrato."
        />
      </PageWrapper>
    );
  }

  const [billingStatus, progression] = await Promise.all([
    getUserBillingStatus(user.id),
    syncProgression(user.id).catch(() => ({ xp: 0 })),
  ]);
  const xp = "xp" in progression && typeof progression.xp === "number" ? progression.xp : 0;

  return (
    <PageWrapper
      title="Impostazioni"
      description="Gestisci voce, personalita e look del tuo compagno. Le modifiche sotto aggiornano subito l'anteprima e poi vengono salvate sul profilo."
    >
      <PremiumPanel className="p-5">
        <div className="grid gap-4 md:grid-cols-4">
          <Info label="Account" value={user.email ?? "Accesso attivo"} />
          <Info label="Piano" value={PLAN_CATALOG[billingStatus.planId].name} />
          <Info label="Avatar" value={profile.avatar_name ?? "Buddy"} />
          <Info label="XP" value={`${xp} XP`} />
        </div>
      </PremiumPanel>

      <PremiumPanel className="p-5">
        <div className="mb-4 flex items-center gap-3">
          <span className="flex h-11 w-11 items-center justify-center rounded-full bg-[#eee3ff] text-[#7c5cff]">
            <Mic className="h-5 w-5" />
          </span>
          <div>
            <h2 className="text-xl font-semibold">Voce del compagno</h2>
            <p className="text-sm text-muted-foreground">La voce cambia il tono delle risposte AI quando la chiave API e attiva.</p>
          </div>
        </div>
        <form action={updateVoiceSettings} className="grid max-w-md gap-3 sm:grid-cols-[1fr_auto] sm:items-end">
          <label className="grid gap-2 text-sm font-medium">
            <Label htmlFor="avatar_voice">Voce</Label>
            <select
              id="avatar_voice"
              name="avatar_voice"
              defaultValue={profile.avatar_voice ?? "nova"}
              className="h-11 rounded-[1rem] border border-white/60 bg-white/72 px-3 text-sm shadow-sm outline-none focus:ring-2 focus:ring-[#7c5cff]/25"
            >
              {voices.map((voice) => (
                <option key={voice} value={voice}>
                  {voice}
                </option>
              ))}
            </select>
          </label>
          <Button type="submit" className="h-11 rounded-full bg-[#7c5cff] hover:bg-[#6d55ed]">
            Salva voce
          </Button>
        </form>
      </PremiumPanel>

      <AvatarCustomizer
        profile={profile}
        planId={billingStatus.planId}
        xp={xp}
        returnTo="/dashboard/settings"
        action={updateAvatarSettings}
        showHeader={false}
      />
    </PageWrapper>
  );
}

function Info({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-[1rem] bg-white/58 p-4">
      <p className="text-sm text-muted-foreground">{label}</p>
      <p className="mt-1 truncate font-semibold">{value}</p>
    </div>
  );
}
