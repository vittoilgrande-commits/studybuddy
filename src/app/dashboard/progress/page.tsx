import { redirect } from "next/navigation";
import { BarChart3, Clock, Flame, Star, Target, Trophy } from "lucide-react";
import { PremiumPanel } from "@/components/premium/premium-panel";
import { Badge } from "@/components/ui/badge";
import { createClient } from "@/lib/supabase/server";
import { syncProgression } from "@/services/progression";

export const dynamic = "force-dynamic";

const week = ["Lun", "Mar", "Mer", "Gio", "Ven", "Sab", "Dom"];

export default async function ProgressPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const sevenDaysAgo = new Date();
  sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 6);
  sevenDaysAgo.setHours(0, 0, 0, 0);

  const progression = await syncProgression(user.id);
  const [{ count: sessionsCount }, { count: materialsCount }, { count: quizCount }, { data: recentSessions }] =
    await Promise.all([
      supabase.from("sessions").select("id", { count: "exact", head: true }).eq("user_id", user.id),
      supabase.from("materials").select("id", { count: "exact", head: true }).eq("user_id", user.id),
      supabase.from("quiz_attempts").select("id", { count: "exact", head: true }).eq("user_id", user.id),
      supabase
        .from("sessions")
        .select("started_at")
        .eq("user_id", user.id)
        .gte("started_at", sevenDaysAgo.toISOString()),
    ]);

  const sessionsByDay = buildWeeklyActivity(recentSessions ?? []);
  const maxDailySessions = Math.max(1, ...sessionsByDay.map((day) => day.count));

  return (
    <section className="relative min-h-[calc(100vh-7rem)] overflow-hidden rounded-[1.55rem] bg-[#f7f1eb] p-6 shadow-[0_28px_80px_rgba(77,61,47,0.12)]">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_22%_10%,rgba(255,255,255,0.86),transparent_28%),radial-gradient(circle_at_78%_18%,rgba(199,181,255,0.36),transparent_32%)]" />
      <div className="relative mb-6 flex items-center justify-between">
        <div>
          <p className="text-sm text-muted-foreground">Progressi</p>
          <h1 className="text-3xl font-semibold tracking-normal">Il tuo percorso con StudyBuddy</h1>
        </div>
        <Badge className="rounded-full bg-white/75 px-4 py-2 text-[#6b55e7]">Dati reali salvati</Badge>
      </div>

      <div className="relative grid gap-4 lg:grid-cols-3">
        <Metric icon={Clock} label="Tempo registrato" value={formatMinutes(progression.totalStudyMinutes)} note={`${formatMinutes(progression.focusMinutes)} in Focus Room`} />
        <Metric icon={Target} label="Sessioni completate" value={sessionsCount ?? 0} note={`${materialsCount ?? 0} materiali in libreria`} />
        <Metric icon={Star} label="Punti esperienza" value={`${progression.xp} XP`} note={`Livello ${progression.level}`} />
      </div>

      <div className="relative mt-5 grid gap-5 xl:grid-cols-[1fr_22rem]">
        <PremiumPanel className="p-6">
          <div className="mb-6 flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground">Ultimi 7 giorni</p>
              <h2 className="text-xl font-semibold">Ritmo di studio</h2>
            </div>
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <span className="h-2 w-2 rounded-full bg-[#7c5cff]" />
              Sessioni salvate
            </div>
          </div>
          <div className="flex h-72 items-end gap-4 border-b border-[#ddd3ca] px-2">
            {sessionsByDay.map((bar) => (
              <div key={bar.day} className="flex flex-1 flex-col items-center gap-3">
                <div className="flex h-56 w-full items-end justify-center">
                  <div
                    className="w-8 rounded-t-xl bg-[#b9a6ff] transition-all"
                    style={{ height: `${bar.count === 0 ? 8 : Math.max(14, (bar.count / maxDailySessions) * 100)}%` }}
                    title={`${bar.count} sessioni`}
                  />
                </div>
                <span className="text-sm text-muted-foreground">{bar.day}</span>
              </div>
            ))}
          </div>
          <p className="mt-4 text-sm text-muted-foreground">
            Il grafico non inventa attivita&apos;: mostra solo sessioni presenti nel database.
          </p>
        </PremiumPanel>

        <PremiumPanel className="p-6">
          <h2 className="text-xl font-semibold">Obiettivi vivi</h2>
          <div className="mt-5 space-y-5">
            <Goal label="Completa 5 sessioni" value={Math.min(100, (progression.studySessionsCount / 5) * 100)} icon={Trophy} />
            <Goal label="Studia 2 ore in focus" value={Math.min(100, (progression.focusMinutes / 120) * 100)} icon={Clock} />
            <Goal label="Fai 3 quiz" value={Math.min(100, ((quizCount ?? 0) / 3) * 100)} icon={BarChart3} />
            <Goal label="Fai 3 test orali" value={Math.min(100, (progression.oralAttemptsCount / 3) * 100)} icon={Flame} />
            <Goal label="Mastery generale" value={progression.masteryScore} icon={Target} />
          </div>
        </PremiumPanel>
      </div>
    </section>
  );
}

function formatMinutes(minutes: number) {
  if (minutes >= 60) {
    const hours = Math.floor(minutes / 60);
    const remainder = minutes % 60;
    return remainder > 0 ? `${hours}h ${remainder}m` : `${hours}h`;
  }

  return `${minutes} min`;
}

function Metric({
  icon: Icon,
  label,
  value,
  note,
}: {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  value: React.ReactNode;
  note: string;
}) {
  return (
    <PremiumPanel className="p-5">
      <Icon className="h-5 w-5 text-[#7c5cff]" />
      <p className="mt-4 text-sm text-muted-foreground">{label}</p>
      <p className="mt-2 text-3xl font-semibold">{value}</p>
      <p className="mt-2 text-sm text-[#6d6158]">{note}</p>
    </PremiumPanel>
  );
}

function Goal({ icon: Icon, label, value }: { icon: React.ComponentType<{ className?: string }>; label: string; value: number }) {
  return (
    <div>
      <div className="mb-2 flex items-center justify-between text-sm">
        <span className="flex items-center gap-2 font-medium">
          <Icon className="h-4 w-4 text-[#7c5cff]" />
          {label}
        </span>
        <span>{Math.round(value)}%</span>
      </div>
      <div className="h-2 overflow-hidden rounded-full bg-[#e6ddd5]">
        <div className="h-full rounded-full bg-[#54c98b]" style={{ width: `${Math.max(4, value)}%` }} />
      </div>
    </div>
  );
}

function buildWeeklyActivity(sessions: Array<{ started_at: string }>) {
  const counts = new Map<string, number>();

  for (const session of sessions) {
    const started = new Date(session.started_at);
    const key = started.toISOString().slice(0, 10);
    counts.set(key, (counts.get(key) ?? 0) + 1);
  }

  return Array.from({ length: 7 }).map((_, index) => {
    const date = new Date();
    date.setDate(date.getDate() - (6 - index));
    const key = date.toISOString().slice(0, 10);
    return {
      day: week[date.getDay() === 0 ? 6 : date.getDay() - 1],
      count: counts.get(key) ?? 0,
    };
  });
}
