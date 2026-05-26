import { CheckCircle2, Play, Sparkles, Volume2 } from "lucide-react";
import { completeOnboarding } from "@/app/dashboard/onboarding/actions";
import { AvatarStage } from "@/components/avatar/avatar-stage";
import { PremiumPanel } from "@/components/premium/premium-panel";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { personas } from "@/lib/personas";
import { cn } from "@/lib/utils";

export const dynamic = "force-dynamic";

const personaCopy: Record<string, { tag: string; tone: string; promise: string }> = {
  "senpai-calm": {
    tag: "Calmo",
    tone: "Paziente e rassicurante",
    promise: "Ti guida con calma, una domanda alla volta, senza farti sentire sotto pressione.",
  },
  "sensei-sever": {
    tag: "Rigoroso",
    tone: "Preciso e diretto",
    promise: "Nota le risposte vaghe, chiede definizioni esatte e ti prepara alla pressione vera.",
  },
  "rival-energetic": {
    tag: "Energetico",
    tone: "Competitivo e veloce",
    promise: "Tiene alto il ritmo, trasforma ogni risposta giusta in una sfida successiva.",
  },
  motivator: {
    tag: "Mentore",
    tone: "Motivante e presente",
    promise: "Celebra i progressi, recupera gli errori e ti rimette in carreggiata quando perdi focus.",
  },
  "prof-detail": {
    tag: "Analitico",
    tone: "Metodico e puntiglioso",
    promise: "Controlla nessi causali, termini tecnici e passaggi mancanti nelle spiegazioni.",
  },
};

export default function OnboardingPage() {
  const featuredPersona = personas.find((persona) => persona.key === "senpai-calm") ?? personas[0];

  return (
    <section className="relative min-h-[calc(100vh-7rem)] overflow-hidden rounded-[1.65rem] bg-[#f7eee6] text-[#191514] shadow-[0_30px_90px_rgba(38,27,18,0.14)]">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_22%_10%,rgba(255,255,255,0.92),transparent_30%),radial-gradient(circle_at_72%_8%,rgba(171,145,255,0.36),transparent_32%),linear-gradient(135deg,#fff8f1_0%,#ead8cb_52%,#eee8ff_100%)]" />
      <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(255,255,255,0.28),rgba(255,255,255,0)_58%,rgba(124,92,255,0.08))]" />

      <form action={completeOnboarding} className="relative grid min-h-[calc(100vh-7rem)] gap-6 p-5 lg:p-7 xl:grid-cols-[minmax(0,1fr)_25rem]">
        <div className="flex flex-col gap-6">
          <div className="max-w-2xl">
            <p className="inline-flex items-center gap-2 rounded-full bg-white/70 px-3 py-1.5 text-sm font-medium text-[#655a51] shadow-sm backdrop-blur">
              <Sparkles className="h-4 w-4 text-[#7c5cff]" />
              Primo incontro
            </p>
            <h1 className="mt-5 text-4xl font-semibold leading-tight tracking-normal md:text-5xl">
              Scegli il tuo StudyBuddy.
            </h1>
            <p className="mt-3 max-w-xl text-base leading-7 text-[#5e5148]">
              Ogni personalita cambia ritmo, voce, incoraggiamento e modo di correggerti. Deve sembrare una presenza, non un menu.
            </p>
          </div>

          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-5">
            {personas.map((persona) => {
              const copy = personaCopy[persona.key];
              const selectedByDefault = persona.key === "senpai-calm";

              return (
                <label key={persona.key} className="group cursor-pointer">
                  <input className="peer sr-only" type="radio" name="persona" value={persona.key} defaultChecked={selectedByDefault} />
                  <div className="relative flex h-full min-h-[22rem] flex-col overflow-hidden rounded-[1.25rem] border border-white/60 bg-white/62 shadow-[0_24px_60px_rgba(75,57,42,0.10)] backdrop-blur-xl transition duration-300 hover:-translate-y-1 hover:bg-white/78 peer-checked:border-[#7c5cff] peer-checked:ring-2 peer-checked:ring-[#7c5cff]/25">
                    <div className="relative h-44 overflow-hidden bg-[#ead8cb]">
                      <AvatarStage
                        avatarStyle={persona.key}
                        avatarAccessory={persona.key === "prof-detail" ? "glasses" : persona.key === "rival-energetic" ? "cap" : "none"}
                        avatarPalette={persona.key === "rival-energetic" ? "cream" : persona.key === "motivator" ? "aurora" : persona.key === "prof-detail" ? "navy" : "purple"}
                        mode="compact"
                        showChrome={false}
                        emotionOverride={selectedByDefault ? "speaking" : "idle"}
                        interactive={false}
                        syncPersona={false}
                        className="h-full min-h-0 rounded-none border-0 bg-transparent transition duration-500 group-hover:scale-105"
                        avatarClassName="h-[128%] max-w-[11rem]"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#2b1d18]/35 via-transparent to-transparent" />
                      <span className="absolute left-3 top-3 rounded-full bg-white/82 px-3 py-1 text-xs font-medium text-[#6b55e7] shadow-sm backdrop-blur">
                        {copy.tag}
                      </span>
                      <span className="absolute right-3 top-3 hidden h-8 w-8 items-center justify-center rounded-full bg-[#7c5cff] text-white shadow-sm peer-checked:flex">
                        <CheckCircle2 className="h-4 w-4" />
                      </span>
                    </div>

                    <div className="flex flex-1 flex-col p-4">
                      <h2 className="text-lg font-semibold">{persona.name}</h2>
                      <p className="mt-1 text-sm font-medium text-[#6b5d53]">{copy.tone}</p>
                      <p className="mt-3 text-sm leading-6 text-muted-foreground">{copy.promise}</p>
                      <div className="mt-auto flex items-center justify-between pt-4">
                        <span className="inline-flex items-center gap-2 rounded-full bg-[#f2eaff] px-3 py-1.5 text-xs font-medium text-[#6b55e7]">
                          <Volume2 className="h-3.5 w-3.5" />
                          {persona.voice}
                        </span>
                        <span className="flex h-9 w-9 items-center justify-center rounded-full border border-[#ddd0c6] bg-white/65 text-[#7c5cff]">
                          <Play className="h-4 w-4 fill-current" />
                        </span>
                      </div>
                    </div>
                  </div>
                </label>
              );
            })}
          </div>
        </div>

        <div className="fixed bottom-5 right-5 z-50 xl:hidden">
          <Button size="lg" type="submit" className="h-12 rounded-full bg-[#7c5cff] px-6 text-white shadow-[0_18px_46px_rgba(124,92,255,0.34)] hover:bg-[#6d55ed]">
            Continua
          </Button>
        </div>

        <PremiumPanel className="self-start overflow-hidden p-0 xl:sticky xl:top-20">
          <div className="relative h-[27rem] overflow-hidden bg-[#ead8cb]">
            <AvatarStage
              avatarStyle={featuredPersona.key}
              avatarOutfit="cream-hoodie"
              avatarAccessory="book"
              avatarRoom="warm-studio"
              avatarPalette="purple"
              mode="full"
              showChrome={false}
              emotionOverride="speaking"
              interactive={false}
              syncPersona={false}
              className="h-full min-h-0 rounded-none border-0 bg-transparent"
              avatarClassName="h-[112%] max-w-[27rem]"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#2a1d18]/35 via-transparent to-transparent" />
            <div className="absolute bottom-5 left-5 right-5 rounded-[1.15rem] border border-white/55 bg-white/72 p-4 shadow-[0_22px_60px_rgba(75,57,42,0.16)] backdrop-blur-xl">
              <p className="text-sm font-medium text-[#7c5cff]">Anteprima relazione</p>
              <p className="mt-2 text-lg font-semibold">Senpai Calmo ti accompagna senza giudicarti.</p>
              <p className="mt-2 text-sm leading-6 text-muted-foreground">
                Inizia dolce, resta presente, poi aumenta la precisione quando sei pronta.
              </p>
            </div>
          </div>

          <div className="grid gap-4 p-5">
            <div className="grid gap-2">
              <Label htmlFor="avatar_name">Nome del compagno</Label>
              <Input id="avatar_name" name="avatar_name" placeholder="Senpai Calmo" className="h-12 rounded-[1rem] bg-white/72" />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="study_goal">Obiettivo iniziale</Label>
              <Input id="study_goal" name="study_goal" placeholder="Preparare interrogazione di biologia" className="h-12 rounded-[1rem] bg-white/72" />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="difficulty_level">Intensita</Label>
              <select
                id="difficulty_level"
                name="difficulty_level"
                defaultValue="adaptive"
                className={cn("h-12 rounded-[1rem] border border-white/65 bg-white/72 px-4 text-sm shadow-sm outline-none focus:ring-2 focus:ring-[#7c5cff]/35")}
              >
                <option value="gentle">Gentile</option>
                <option value="adaptive">Adattiva</option>
                <option value="exam">Pressione esame</option>
              </select>
            </div>
            <Button size="lg" type="submit" className="h-12 rounded-[1rem] bg-[#7c5cff] text-white shadow-[0_18px_46px_rgba(124,92,255,0.28)] hover:bg-[#6d55ed]">
              Entra nella stanza studio
            </Button>
          </div>
        </PremiumPanel>
      </form>
    </section>
  );
}
