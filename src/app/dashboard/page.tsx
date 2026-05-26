import type { ComponentType } from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import {
  BookOpen,
  CalendarDays,
  CheckCircle2,
  CircleDashed,
  FilePlus2,
  FlaskConical,
  Keyboard,
  Mic,
  Play,
  Sparkles,
  Target,
  Trophy,
} from "lucide-react";
import { AvatarStage } from "@/components/avatar/avatar-stage";
import { PremiumPanel } from "@/components/premium/premium-panel";
import { VoiceWave } from "@/components/premium/voice-wave";
import { Button } from "@/components/ui/button";
import { createClient } from "@/lib/supabase/server";
import { cn } from "@/lib/utils";
import { getPersona, personas } from "@/lib/personas";
import { syncProgression } from "@/services/progression";
import type { MaterialStatus, MaterialType } from "@/types/database";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("avatar_name,avatar_style,avatar_outfit,avatar_accessory,avatar_room,avatar_palette,study_goal,onboarding_completed")
    .eq("user_id", user.id)
    .maybeSingle();

  if (!profile || !profile.onboarding_completed) {
    redirect("/dashboard/onboarding");
  }

  const [{ data: materials }, { count: sessionsCount }, progression] = await Promise.all([
    supabase
      .from("materials")
      .select("id,title,type,status,created_at")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false })
      .limit(4),
    supabase
      .from("sessions")
      .select("id", { count: "exact", head: true })
      .eq("user_id", user.id),
    syncProgression(user.id),
  ]);

  const persona = getPersona(profile.avatar_style);
  const displayName = profile.avatar_name ?? persona.name;
  const readyMaterials = (materials ?? []).filter((material) => material.status === "ready");
  const nextMaterial = readyMaterials[0] ?? materials?.[0];
  const actionMaterial = readyMaterials[0];
  const primaryStudyHref = nextMaterial?.status === "ready" ? `/dashboard/chat/${nextMaterial.id}` : "/dashboard/materials/upload";
  const objectiveProgress = nextMaterial?.status === "ready" ? Math.max(20, progression.masteryScore) : nextMaterial ? getStatusProgress(nextMaterial.status) : 0;

  return (
    <section className="relative min-h-[calc(100vh-5rem)] overflow-hidden rounded-[1.65rem] border border-white/10 bg-[#080b16] text-white shadow-[0_30px_90px_rgba(0,0,0,0.34)]">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_10%,rgba(139,108,255,0.42),transparent_28%),radial-gradient(circle_at_76%_18%,rgba(255,178,101,0.22),transparent_32%),radial-gradient(circle_at_48%_88%,rgba(66,210,153,0.16),transparent_28%),linear-gradient(135deg,#080b16_0%,#121224_45%,#301e24_100%)]" />
      <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(255,255,255,0.06)_0%,rgba(255,255,255,0.02)_45%,rgba(0,0,0,0.34)_100%)]" />

      <div className="relative grid min-h-[calc(100vh-5rem)] gap-5 p-3 sm:p-4 lg:grid-cols-[minmax(0,1fr)_22rem] xl:p-5 2xl:grid-cols-[minmax(0,1fr)_26rem]">
        <main className="relative min-h-[40rem] overflow-hidden rounded-[1.45rem] border border-white/10 bg-white/8 shadow-[0_28px_80px_rgba(0,0,0,0.26)] backdrop-blur-xl">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_55%_12%,rgba(255,236,202,0.32),transparent_28%),radial-gradient(circle_at_68%_74%,rgba(139,108,255,0.24),transparent_30%)]" />
          <div className="absolute inset-x-0 bottom-0 h-44 bg-gradient-to-t from-black/38 to-transparent" />

          <AvatarStage
            avatarStyle={profile.avatar_style}
            avatarOutfit={profile.avatar_outfit}
            avatarAccessory={profile.avatar_accessory}
            avatarRoom={profile.avatar_room}
            avatarPalette={profile.avatar_palette}
            mode="full"
            showChrome={false}
            avatarClassName="bottom-0 left-[62%] right-auto top-auto w-[24rem] max-w-none -translate-x-1/2 opacity-100 md:left-[64%] md:w-[31rem] lg:left-[67%] lg:w-[34rem] xl:left-[64%] xl:w-[37rem] 2xl:left-1/2 2xl:w-[42rem]"
            className="absolute inset-0 h-full min-h-0 rounded-none border-0 bg-transparent shadow-none"
            interactive={false}
          />

          <div className="relative z-10 min-h-[40rem] p-4 sm:p-6 lg:p-7">
            <div className="grid gap-5 lg:grid-cols-[minmax(18rem,21rem)_minmax(0,1fr)_minmax(13rem,17rem)]">
              <div className="space-y-5">
                <div className="max-w-[20rem] rounded-[1.2rem] border border-white/10 bg-[#101426]/46 p-4 shadow-[0_18px_50px_rgba(0,0,0,0.18)] backdrop-blur-xl md:max-w-none md:bg-transparent md:p-0 md:shadow-none md:backdrop-blur-0 md:border-0">
                  <p className="inline-flex items-center gap-2 rounded-full border border-white/12 bg-white/10 px-3 py-1.5 text-sm font-medium text-white/72 shadow-sm backdrop-blur">
                    <span className="relative h-2.5 w-2.5 rounded-full bg-[#4bd47d]">
                      <span className="absolute inset-0 animate-ping rounded-full bg-[#4bd47d] opacity-55" />
                    </span>
                    {persona.name} e&apos; online
                  </p>
                  <h1 className="mt-4 text-4xl font-semibold leading-[1.04] tracking-normal text-white md:text-[2.65rem]">
                    Ciao, {displayName}!
                  </h1>
                  <p className="mt-3 text-lg leading-7 text-white/68">Pronta a studiare insieme?</p>
                </div>

                <Link
                  href="/dashboard/study/live"
                  className="group flex w-full items-center gap-4 rounded-[1.2rem] border border-[#8b6cff]/28 bg-[#2b2251]/72 p-3 text-white shadow-[0_22px_70px_rgba(77,59,167,0.24)] backdrop-blur-xl transition hover:-translate-y-0.5 hover:bg-[#352750]/82"
                >
                  <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#7c5cff] shadow-[0_15px_40px_rgba(124,92,255,0.35)]">
                    <Mic className="h-6 w-6" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-base font-semibold">Inizia a parlare</span>
                    <span className="block text-sm leading-5 text-white/72">Premi per una sessione live.</span>
                  </span>
                  <VoiceWave bars={12} className="hidden sm:flex" />
                </Link>

                <PremiumPanel className="border-white/10 bg-[#101426]/48 p-3.5 text-white">
                  <p className="text-sm font-medium text-white/56">Obiettivo di oggi</p>
                  <h2 className="mt-2 text-lg font-semibold leading-snug">
                    {nextMaterial?.title ?? profile.study_goal ?? "Crea la tua prima sessione"}
                  </h2>
                  <div className="mt-4 h-2 rounded-full bg-white/12">
                    <div className="h-full rounded-full bg-[#8b6cff]" style={{ width: `${objectiveProgress}%` }} />
                  </div>
                  <p className="mt-2 text-sm leading-5 text-white/56">
                    {nextMaterial ? getMaterialStatusCopy(nextMaterial.status) : "Carica un contenuto per dare memoria al tuo compagno."}
                  </p>
                </PremiumPanel>
              </div>

              <div className="hidden lg:block" />

              <PremiumPanel className="hidden self-start border-white/12 bg-[#101426]/48 p-4 text-white xl:block 2xl:translate-x-8">
                <p className="text-sm leading-6 text-white/68">
                  Hai fatto progressi reali. Vuoi riprendere da dove avevamo lasciato o facciamo un ripasso veloce?
                </p>
                <div className="mt-4 flex items-center gap-2">
                  <span className="h-8 w-8 rounded-full bg-[#8b6cff]/20" />
                  <VoiceWave bars={8} />
                </div>
              </PremiumPanel>
            </div>

            <div className="pointer-events-auto relative z-20 mt-44 w-full sm:absolute sm:bottom-5 sm:left-1/2 sm:mt-0 sm:w-[min(92%,32rem)] sm:-translate-x-1/2 lg:w-[30rem]">
              <div className="mb-3 hidden grid-cols-3 gap-3 xl:grid">
                <MetricCard icon={Trophy} label="Mastery" value={`${progression.masteryScore}%`} />
                <MetricCard icon={Sparkles} label="Livello" value={`${progression.level}`} />
                <MetricCard icon={CalendarDays} label="Sessioni" value={`${sessionsCount ?? 0}`} />
              </div>

              <PremiumPanel className="border-white/14 bg-white/72 p-4 text-[#201916] sm:p-5">
                <div className="text-center">
                  <p className="text-lg font-semibold">Di cosa vuoi parlare adesso?</p>
                  <p className="text-sm text-muted-foreground">Scegli il modo piu naturale per studiare con il tuo avatar.</p>
                </div>
                <div className="mt-4 grid grid-cols-5 gap-2 sm:gap-3">
                  <DockAction href="/dashboard/materials/upload" icon={FilePlus2} label="Carica" />
                  <DockAction href="/dashboard/materials" icon={Keyboard} label="Scrivi" />
                  <DockAction href="/dashboard/study/live" icon={Mic} label="Voce" primary />
                  <DockAction href={actionMaterial ? `/dashboard/oral-exam/${actionMaterial.id}` : "/dashboard/materials"} icon={Target} label="Esame" />
                  <DockAction href={actionMaterial ? `/dashboard/flashcards/${actionMaterial.id}` : "/dashboard/materials"} icon={BookOpen} label="Ripasso" />
                </div>
              </PremiumPanel>
            </div>
          </div>
        </main>

        <aside className="grid gap-5 lg:block lg:space-y-5">
          <PremiumPanel className="border-white/12 bg-[#101426]/62 p-5 text-white">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-sm text-white/56">Prossima sessione</p>
                <h2 className="text-xl font-semibold">{nextMaterial ? "Continua da qui" : "Crea contesto"}</h2>
              </div>
              <Button asChild className="rounded-full bg-[#7c5cff] px-5 hover:bg-[#6d55ed]">
                <Link href={primaryStudyHref}>{nextMaterial?.status === "ready" ? "Apri" : "Carica"}</Link>
              </Button>
            </div>
            <div className="mt-5 rounded-[1.1rem] border border-white/10 bg-white/10 p-4 shadow-sm">
              <div className="flex items-center gap-4">
                <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-[#dff6e8]">
                  <FlaskConical className="h-7 w-7 text-[#159965]" />
                </div>
                <div className="min-w-0">
                  <p className="truncate font-semibold">{nextMaterial?.title ?? "Nessun materiale ancora"}</p>
                  <p className="text-sm text-white/56">
                    {nextMaterial ? getMaterialStatusCopy(nextMaterial.status) : "Dai al tuo buddy un PDF, un testo o un video."}
                  </p>
                </div>
              </div>
              <div className="mt-4 h-2 rounded-full bg-white/12">
                <div className="h-full rounded-full bg-[#43c783]" style={{ width: `${nextMaterial ? getStatusProgress(nextMaterial.status) : 0}%` }} />
              </div>
            </div>
          </PremiumPanel>

          <PremiumPanel className="border-white/12 bg-[#101426]/62 p-5 text-white">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-white/56">Materiali recenti</p>
                <h2 className="text-xl font-semibold">La tua libreria viva</h2>
              </div>
              <Button asChild variant="secondary" className="rounded-full bg-white/65">
                <Link href="/dashboard/materials">Tutti</Link>
              </Button>
            </div>
            <div className="mt-4 space-y-3">
              {(materials ?? []).length > 0 ? (
                (materials ?? []).map((material, index) => (
                  <Link
                    key={material.id}
                    href={`/dashboard/materials/${material.id}`}
                    className="group flex items-center gap-4 rounded-[1rem] border border-white/10 bg-white/10 p-3 shadow-sm transition hover:-translate-y-0.5 hover:bg-white/16"
                  >
                    <MaterialIcon type={material.type} index={index} />
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-medium">{material.title}</p>
                      <p className="text-sm text-white/52">{getMaterialStatusCopy(material.status)}</p>
                    </div>
                    <span className={cn("h-2.5 w-2.5 rounded-full", material.status === "ready" ? "bg-[#4bd47d]" : material.status === "error" ? "bg-[#f45d48]" : "bg-[#b79cff]")} />
                  </Link>
                ))
              ) : (
                <div className="rounded-[1rem] border border-dashed border-[#d5c7bb] bg-white/35 p-5">
                  <p className="font-medium">La libreria e&apos; vuota.</p>
                  <p className="mt-1 text-sm text-muted-foreground">Carica il primo materiale e l&apos;avatar iniziera&apos; a guidarti su contenuti reali.</p>
                </div>
              )}
            </div>
          </PremiumPanel>

          <PremiumPanel className="border-white/12 bg-[#101426]/62 p-5 text-white lg:col-span-2 2xl:col-span-1">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-white/56">Personalita</p>
                <h2 className="text-xl font-semibold">{persona.name}</h2>
              </div>
              <Button asChild variant="ghost" className="rounded-full">
                <Link href="/dashboard/avatar">Cambia</Link>
              </Button>
            </div>
            <div className="mt-4 grid grid-cols-5 gap-2">
              {personas.map((item) => {
                const Icon = item.icon;
                const selected = item.key === profile.avatar_style;
                return (
                  <Link
                    key={item.key}
                    href="/dashboard/avatar"
                    className={cn(
                      "flex aspect-square items-center justify-center rounded-[1rem] border bg-white/10 shadow-sm transition hover:-translate-y-0.5",
                      selected ? "border-[#8b6cff] ring-2 ring-[#8b6cff]/25" : "border-white/10",
                    )}
                    aria-label={item.name}
                  >
                    <Icon className={cn("h-5 w-5", selected ? "text-[#c9b8ff]" : "text-white/50")} />
                  </Link>
                );
              })}
            </div>
          </PremiumPanel>
        </aside>
      </div>
    </section>
  );
}

function MetricCard({ icon: Icon, label, value }: { icon: ComponentType<{ className?: string }>; label: string; value: string }) {
  return (
    <div className="rounded-[1rem] border border-white/12 bg-[#101426]/54 p-4 text-white shadow-sm backdrop-blur">
      <div className="flex items-center gap-2 text-xs font-medium text-white/52">
        <Icon className="h-4 w-4 text-[#c9b8ff]" />
        {label}
      </div>
      <p className="mt-2 text-2xl font-semibold">{value}</p>
    </div>
  );
}

function DockAction({
  href,
  icon: Icon,
  label,
  primary,
}: {
  href: string;
  icon: ComponentType<{ className?: string }>;
  label: string;
  primary?: boolean;
}) {
  return (
    <Link href={href} className="group flex min-w-0 flex-col items-center gap-2 text-center text-xs font-medium">
      <span
        className={cn(
          "flex h-12 w-12 items-center justify-center rounded-full shadow-sm transition group-hover:-translate-y-1 sm:h-14 sm:w-14",
          primary ? "bg-[#7c5cff] text-white shadow-[0_16px_42px_rgba(124,92,255,0.35)]" : "bg-white/72 text-[#302823]",
        )}
      >
        <Icon className="h-5 w-5" />
      </span>
      <span className="truncate">{label}</span>
    </Link>
  );
}

function MaterialIcon({ type, index }: { type: MaterialType; index: number }) {
  const colors = ["bg-[#ef4a38]", "bg-[#f3a93f]", "bg-[#7c5cff]", "bg-[#3aa877]"];
  return (
    <div className={cn("flex h-12 w-12 shrink-0 items-center justify-center rounded-[0.9rem] text-white", colors[index % colors.length])}>
      {type === "youtube" ? <Play className="h-6 w-6" /> : type === "pdf" ? <BookOpen className="h-6 w-6" /> : <FilePlus2 className="h-6 w-6" />}
    </div>
  );
}

function getMaterialStatusCopy(status: MaterialStatus) {
  if (status === "ready") {
    return "Pronto per una sessione contestuale";
  }

  if (status === "error") {
    return "Richiede attenzione prima di studiare";
  }

  return "StudyBuddy sta preparando il contenuto";
}

function getStatusProgress(status: MaterialStatus) {
  if (status === "ready") return 100;
  if (status === "processing") return 62;
  if (status === "pending") return 28;
  return 8;
}
