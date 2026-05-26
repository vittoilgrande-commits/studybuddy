import { redirect } from "next/navigation";
import { Lock, Mic, Sparkles, Timer, Trophy, Zap } from "lucide-react";
import { AvatarStage } from "@/components/avatar/avatar-stage";
import { FocusSprint } from "@/components/games/focus-sprint";
import { PremiumPanel } from "@/components/premium/premium-panel";
import { Badge } from "@/components/ui/badge";
import { createClient } from "@/lib/supabase/server";
import { GAME_CATALOG, syncProgression } from "@/services/progression";

export const dynamic = "force-dynamic";

export default async function GamesPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const progression = await syncProgression(user.id);
  const { data: profile } = await supabase
    .from("profiles")
    .select("avatar_name,avatar_style")
    .eq("user_id", user.id)
    .maybeSingle();

  return (
    <section className="relative min-h-[calc(100vh-7rem)] overflow-hidden rounded-[1.55rem] bg-[#f7f1eb] p-6 shadow-[0_28px_80px_rgba(77,61,47,0.12)]">
      <div className="grid gap-5 2xl:grid-cols-[minmax(0,1fr)_24rem]">
        <div className="space-y-5">
          <PremiumPanel className="overflow-hidden p-0">
            <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_20rem]">
              <div className="p-6">
                <Badge className="rounded-full bg-[#eee3ff] px-4 py-1.5 text-[#6b55e7]">Test & Quiz Orale</Badge>
                <h1 className="mt-5 max-w-2xl text-4xl font-semibold tracking-normal">
                  Allenati con {profile?.avatar_name ?? "StudyBuddy"} come se fosse gia&apos; esame.
                </h1>
                <p className="mt-3 max-w-xl text-muted-foreground">
                  Le modalita&apos; si sbloccano con mastery reale: quiz, flashcard e risposte orali aggiornano XP e punti deboli.
                </p>
                <div className="mt-6 grid gap-3 sm:grid-cols-3">
                  <ModePill icon={Mic} label="Orale" value={`${progression.oralExamScore}%`} />
                  <ModePill icon={Zap} label="Mastery" value={`${progression.masteryScore}%`} />
                  <ModePill icon={Timer} label="Livello" value={`${progression.level}`} />
                </div>
              </div>
              <div className="bg-[#ead9ca] p-5">
                <AvatarStage
                  avatarStyle={profile?.avatar_style ?? "senpai-calm"}
                  mode="full"
                  className="h-full min-h-[21rem]"
                  showChrome={false}
                  avatarClassName="h-[114%] max-w-[18rem]"
                  imageClassName="object-contain object-bottom"
                />
              </div>
            </div>
          </PremiumPanel>

          {progression.unlockedGames.includes("focus-sprint") ? (
            <FocusSprint weakTopics={progression.weakTopics} />
          ) : (
            <PremiumPanel className="p-5">
              <div className="flex items-center gap-2 text-xl font-semibold">
                  <Lock className="h-5 w-5 text-primary" />
                  Focus Sprint locked
              </div>
              <div className="mt-4 space-y-4">
                <p className="text-sm leading-6 text-muted-foreground">
                  Reach 50% mastery through quizzes, flashcards or oral exams to unlock the first game.
                </p>
                <div className="h-2 overflow-hidden rounded-full bg-[#e6ddd5]">
                  <div className="h-full bg-primary" style={{ width: `${Math.min(100, progression.masteryScore * 2)}%` }} />
                </div>
              </div>
            </PremiumPanel>
          )}

          <div className="grid gap-4 md:grid-cols-3">
            {GAME_CATALOG.map((game) => {
              const unlocked = progression.unlockedGames.includes(game.id);
              return (
                <PremiumPanel key={game.id} className="p-5">
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <h2 className="text-base font-semibold">{game.name}</h2>
                      {unlocked ? <Trophy className="h-4 w-4 text-primary" /> : <Lock className="h-4 w-4 text-muted-foreground" />}
                    </div>
                    <Badge className={unlocked ? "border-primary/30 bg-primary/10 text-primary" : "bg-muted text-muted-foreground"}>
                      {unlocked ? "Sbloccato" : `${game.requirement}% mastery`}
                    </Badge>
                  </div>
                  <div className="mt-4">
                    <p className="text-sm leading-6 text-muted-foreground">{game.reward}</p>
                  </div>
                </PremiumPanel>
              );
            })}
          </div>
        </div>

        <PremiumPanel className="p-5">
          <div className="flex items-center gap-2 text-xl font-semibold">
              <Sparkles className="h-5 w-5 text-primary" />
              Level {progression.level}
          </div>
          <div className="mt-5 space-y-4 text-sm">
            <div>
              <div className="mb-2 flex justify-between text-muted-foreground">
                <span>{progression.xp} XP</span>
                <span>{progression.xpForNextLevel} XP next</span>
              </div>
              <div className="h-2 overflow-hidden rounded-full bg-muted">
                <div className="h-full bg-primary" style={{ width: `${progression.levelProgress}%` }} />
              </div>
            </div>
            <div className="rounded-md border p-3">
              <p className="text-muted-foreground">Mastery</p>
              <p className="mt-1 text-2xl font-semibold">{progression.masteryScore}%</p>
            </div>
            <div>
              <p className="mb-2 text-muted-foreground">Weak topics</p>
              <div className="flex flex-wrap gap-2">
                {progression.weakTopics.length > 0 ? (
                  progression.weakTopics.map((topic) => <Badge key={topic}>{topic}</Badge>)
                ) : (
                  <Badge className="bg-muted text-muted-foreground">Nessun punto debole ancora</Badge>
                )}
              </div>
            </div>
          </div>
        </PremiumPanel>
      </div>
    </section>
  );
}

function ModePill({
  icon: Icon,
  label,
  value,
}: {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  value: string;
}) {
  return (
    <div className="rounded-[1rem] bg-white/68 p-4 shadow-sm">
      <Icon className="h-4 w-4 text-[#7c5cff]" />
      <p className="mt-3 text-sm text-muted-foreground">{label}</p>
      <p className="text-2xl font-semibold">{value}</p>
    </div>
  );
}
