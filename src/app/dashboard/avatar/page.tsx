import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { updateAvatarSettings } from "@/app/dashboard/settings/actions";
import { AvatarCustomizer } from "@/components/avatar/avatar-customizer";
import { Button } from "@/components/ui/button";
import { PLAN_CATALOG } from "@/lib/billing/plans";
import { getPersona } from "@/lib/personas";
import { createClient } from "@/lib/supabase/server";
import { getUserBillingStatus } from "@/services/ai-usage";
import { syncProgression } from "@/services/progression";

export const dynamic = "force-dynamic";

export default async function AvatarPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("avatar_name,avatar_style,study_goal,difficulty_level,avatar_outfit,avatar_accessory,avatar_room,avatar_palette,onboarding_completed")
    .eq("user_id", user.id)
    .maybeSingle();

  if (!profile || !profile.onboarding_completed) {
    redirect("/dashboard/onboarding");
  }

  const persona = getPersona(profile.avatar_style);
  const [billingStatus, progression] = await Promise.all([
    getUserBillingStatus(user.id),
    syncProgression(user.id).catch(() => ({
      xp: 0,
      level: 1,
      xpForNextLevel: 200,
      levelProgress: 0,
      masteryScore: 0,
      averageQuizScore: 0,
      oralExamScore: 0,
      flashcardMastery: 0,
      attemptsCount: 0,
      oralAttemptsCount: 0,
      flashcardsCount: 0,
      studySessionsCount: 0,
      liveSessionsCount: 0,
      focusMinutes: 0,
      totalStudyMinutes: 0,
      unlockedGames: [],
      weakTopics: [],
    })),
  ]);

  return (
    <section className="relative min-h-[calc(100vh-7rem)] overflow-hidden rounded-[1.55rem] bg-[#f4eee8] p-4 shadow-[0_28px_80px_rgba(77,61,47,0.16)] sm:p-6">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_28%_12%,rgba(255,255,255,0.82),transparent_28%),radial-gradient(circle_at_78%_18%,rgba(202,186,255,0.35),transparent_30%)]" />
      <div className="relative mb-5 flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-sm text-muted-foreground">Avatar / Personalizzazione</p>
          <h1 className="text-3xl font-semibold tracking-normal">{profile.avatar_name ?? persona.name}</h1>
          <p className="mt-1 text-sm text-[#6a5d54]">
            {PLAN_CATALOG[billingStatus.planId].name} - {progression.xp} XP disponibili per sblocchi cosmetici
          </p>
        </div>
        <Button asChild variant="secondary" className="rounded-full bg-white/75">
          <Link href="/dashboard">
            <ArrowLeft className="h-4 w-4" />
            Torna alla home
          </Link>
        </Button>
      </div>

      <AvatarCustomizer
        profile={profile}
        planId={billingStatus.planId}
        xp={progression.xp}
        returnTo="/dashboard/avatar"
        action={updateAvatarSettings}
      />
    </section>
  );
}
