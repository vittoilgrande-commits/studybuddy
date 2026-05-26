import { notFound, redirect } from "next/navigation";
import { BookOpenCheck, Brain, Mic, Sparkles, Timer } from "lucide-react";
import { AvatarStage } from "@/components/avatar/avatar-stage";
import { PremiumPanel } from "@/components/premium/premium-panel";
import { QuizPanel } from "@/components/quiz/quiz-panel";
import { Badge } from "@/components/ui/badge";
import { createClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export default async function QuizPage({ params }: { params: Promise<{ materialId: string }> }) {
  const resolvedParams = await params;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const [{ data: material }, { data: profile }, { count: attemptsCount }] = await Promise.all([
    supabase
      .from("materials")
      .select("id,title")
      .eq("id", resolvedParams.materialId)
      .eq("user_id", user.id)
      .single(),
    supabase
      .from("profiles")
      .select("avatar_name,avatar_style,avatar_outfit,avatar_accessory,avatar_room,avatar_palette")
      .eq("user_id", user.id)
      .maybeSingle(),
    supabase
      .from("quiz_attempts")
      .select("id", { count: "exact", head: true })
      .eq("material_id", resolvedParams.materialId)
      .eq("user_id", user.id),
  ]);

  if (!material) {
    notFound();
  }

  return (
    <section className="relative min-h-[calc(100vh-7rem)] overflow-hidden rounded-[1.55rem] bg-[#f7f1eb] p-5 shadow-[0_28px_80px_rgba(77,61,47,0.12)] lg:p-6">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_22%_10%,rgba(255,255,255,0.88),transparent_30%),radial-gradient(circle_at_76%_12%,rgba(199,181,255,0.36),transparent_32%),linear-gradient(135deg,#fff8f1_0%,#ead8cb_58%,#f0ebff_100%)]" />
      <div className="relative grid gap-5 2xl:grid-cols-[minmax(0,1fr)_24rem]">
        <div className="space-y-5">
          <PremiumPanel className="overflow-hidden p-0">
            <div className="grid gap-0 lg:grid-cols-[minmax(0,1fr)_20rem]">
              <div className="p-6 lg:p-7">
                <Badge className="rounded-full bg-[#eee3ff] px-4 py-1.5 text-[#6b55e7]">
                  Test adattivo
                </Badge>
                <h1 className="mt-5 max-w-3xl text-4xl font-semibold tracking-normal">
                  Allenati con {profile?.avatar_name ?? "StudyBuddy"} su {material.title}.
                </h1>
                <p className="mt-3 max-w-2xl text-sm leading-6 text-[#6b6159]">
                  Prima prova libera, poi modalita&apos; esame: StudyBuddy salva il tentativo, trova i punti deboli e aggiorna la progressione.
                </p>
                <div className="mt-6 grid gap-3 sm:grid-cols-3">
                  <HeroStat icon={Brain} label="Modalita" value="Practice / Exam" />
                  <HeroStat icon={Timer} label="Tentativi" value={attemptsCount ?? 0} />
                  <HeroStat icon={Mic} label="Prossimo step" value="Orale" />
                </div>
              </div>
              <div className="bg-[#ead9ca]/88 p-5">
                <AvatarStage
                  avatarStyle={profile?.avatar_style ?? "senpai-calm"}
                  avatarOutfit={profile?.avatar_outfit}
                  avatarAccessory={profile?.avatar_accessory}
                  avatarRoom={profile?.avatar_room}
                  avatarPalette={profile?.avatar_palette}
                  mode="full"
                  className="h-full min-h-[21rem]"
                  showChrome={false}
                  avatarClassName="h-[114%] max-w-[18rem]"
                  imageClassName="object-contain object-bottom"
                />
              </div>
            </div>
          </PremiumPanel>

          <QuizPanel materialId={material.id} materialTitle={material.title} />
        </div>

        <aside className="space-y-5">
          <PremiumPanel className="p-5">
            <div className="flex items-center gap-2 text-xl font-semibold">
              <Sparkles className="h-5 w-5 text-[#7c5cff]" />
              Ritmo consigliato
            </div>
            <div className="mt-5 space-y-3 text-sm text-[#6b6159]">
              <p className="rounded-[1rem] bg-white/68 p-4">
                Rispondi senza guardare gli appunti. Dopo il risultato passa all&apos;esame orale per consolidare davvero.
              </p>
              <p className="rounded-[1rem] bg-[#f0e8ff] p-4 text-[#5b42c8]">
                Obiettivo: almeno 80% prima di segnare il materiale come forte.
              </p>
            </div>
          </PremiumPanel>
          <PremiumPanel className="p-5">
            <div className="flex items-center gap-2 text-xl font-semibold">
              <BookOpenCheck className="h-5 w-5 text-[#7c5cff]" />
              Materiale
            </div>
            <p className="mt-3 text-sm leading-6 text-[#6b6159]">{material.title}</p>
          </PremiumPanel>
        </aside>
      </div>
    </section>
  );
}

function HeroStat({
  icon: Icon,
  label,
  value,
}: {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  value: React.ReactNode;
}) {
  return (
    <div className="rounded-[1rem] bg-white/68 p-4 shadow-sm">
      <Icon className="h-4 w-4 text-[#7c5cff]" />
      <p className="mt-3 text-sm text-muted-foreground">{label}</p>
      <p className="truncate text-xl font-semibold">{value}</p>
    </div>
  );
}
