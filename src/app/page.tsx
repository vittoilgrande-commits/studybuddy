import Image from "next/image";
import Link from "next/link";
import { ArrowRight, BookOpen, Brain, Mic, Sparkles, Trophy, Users } from "lucide-react";
import { AvatarStage } from "@/components/avatar/avatar-stage";
import { PremiumButton } from "@/components/premium/premium-button";
import { PremiumPanel } from "@/components/premium/premium-panel";
import { VoiceWave } from "@/components/premium/voice-wave";

const features = [
  {
    icon: Mic,
    title: "Compagno vocale",
    copy: "Parli, lui ascolta, risponde e ti accompagna nello studio senza sembrare un tool freddo.",
  },
  {
    icon: BookOpen,
    title: "Materiali vivi",
    copy: "PDF, appunti, immagini e video diventano contesto per spiegazioni, quiz e ripasso.",
  },
  {
    icon: Trophy,
    title: "Progressione reale",
    copy: "XP, mastery e cosmetici sbloccabili creano un ciclo di ritorno quotidiano.",
  },
];

export default function Home() {
  return (
    <main className="min-h-screen overflow-hidden bg-[#080b16] text-white">
      <section className="relative min-h-screen px-4 py-5 sm:px-6 lg:px-8">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_18%_12%,rgba(139,108,255,0.40),transparent_30%),radial-gradient(circle_at_80%_10%,rgba(255,178,101,0.22),transparent_34%),radial-gradient(circle_at_62%_90%,rgba(84,201,139,0.16),transparent_28%),linear-gradient(135deg,#080b16_0%,#111324_48%,#2c1d23_100%)]" />
        <div className="absolute inset-x-0 bottom-0 h-1/2 bg-[linear-gradient(180deg,rgba(255,255,255,0),rgba(0,0,0,0.34))]" />

        <nav className="relative mx-auto flex max-w-7xl items-center justify-between rounded-full border border-white/12 bg-white/8 px-4 py-3 shadow-[0_20px_60px_rgba(0,0,0,0.22)] backdrop-blur-xl">
          <Link href="/" className="flex items-center gap-3 text-xl font-semibold tracking-normal">
            <span className="relative h-10 w-10 overflow-hidden rounded-full bg-[#ead5c5]">
              <Image src="/avatars/logo-avatar.png" alt="" fill sizes="40px" className="object-cover" />
            </span>
            Study<span className="-ml-3 text-[#7c5cff]">Buddy</span>
          </Link>
          <div className="flex items-center gap-2">
            <PremiumButton asChild variant="glass" size="sm" className="hidden sm:inline-flex">
              <Link href="/login">Accedi</Link>
            </PremiumButton>
            <PremiumButton asChild size="sm">
              <Link href="/register">
                Inizia <ArrowRight className="h-4 w-4" />
              </Link>
            </PremiumButton>
          </div>
        </nav>

        <div className="relative mx-auto grid min-h-[calc(100vh-5rem)] max-w-7xl items-center gap-8 py-10 lg:grid-cols-[0.9fr_1.1fr]">
          <div className="z-10 max-w-3xl">
            <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-white/12 bg-white/10 px-4 py-2 text-sm font-medium text-[#c9b8ff] shadow-sm backdrop-blur">
              <Sparkles className="h-4 w-4" />
              Avatar-first AI study companion
            </div>
            <h1 className="text-5xl font-semibold leading-[0.98] tracking-normal sm:text-6xl lg:text-7xl">
              Studia con qualcuno che sembra davvero li con te.
            </h1>
            <p className="mt-6 max-w-2xl text-lg leading-8 text-white/64">
              StudyBuddy trasforma materiali, voce, quiz e focus room in un&apos;esperienza con un compagno AI vivo,
              caldo e personalizzabile.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <PremiumButton asChild size="lg">
                <Link href="/register">
                  Crea il tuo StudyBuddy <ArrowRight className="h-4 w-4" />
                </Link>
              </PremiumButton>
              <PremiumButton asChild variant="glass" size="lg">
                <Link href="/login">Ho gia&apos; un account</Link>
              </PremiumButton>
            </div>
            <div className="mt-8 grid max-w-xl grid-cols-3 gap-3">
              <TrustMetric icon={Users} label="Compagno" value="1:1" />
              <TrustMetric icon={Brain} label="Modalita" value="8" />
              <TrustMetric icon={Trophy} label="XP" value="Live" />
            </div>
          </div>

          <div className="relative min-h-[42rem]">
            <div className="absolute inset-0 rounded-[2rem] border border-white/12 bg-[linear-gradient(135deg,#101426,#20172e_42%,#4a2b22)] shadow-[0_35px_100px_rgba(0,0,0,0.34)]" />
            <div className="absolute inset-0 rounded-[2rem] bg-[radial-gradient(circle_at_50%_4%,rgba(255,230,190,0.42),transparent_30%),linear-gradient(180deg,rgba(255,255,255,0.06),rgba(3,6,18,0.42))]" />
            <div className="absolute left-8 top-8 z-10 rounded-[1.25rem] border border-white/12 bg-[#101426]/64 p-4 text-sm leading-6 text-white shadow-[0_20px_60px_rgba(0,0,0,0.22)] backdrop-blur-xl">
              <p className="max-w-[13rem]">Sono il tuo compagno. Carica un materiale e lo studiamo insieme.</p>
              <VoiceWave bars={26} className="mt-3 h-8 text-[#7c5cff]" />
            </div>
            <div className="absolute bottom-8 right-8 z-10 max-w-[15rem] rounded-[1.25rem] border border-white/12 bg-[#101426]/64 p-4 shadow-[0_20px_60px_rgba(0,0,0,0.22)] backdrop-blur-xl">
              <p className="text-sm font-semibold">Prossima sessione</p>
              <p className="mt-2 text-sm text-white/58">Ripasso guidato, test orale e flashcard generate dai tuoi materiali.</p>
            </div>
            <div className="absolute inset-x-4 bottom-0 top-8 sm:inset-x-8">
              <AvatarStage
                avatarStyle="senpai-calm"
                avatarOutfit="cream-hoodie"
                avatarAccessory="book"
                avatarRoom="warm-studio"
                avatarPalette="purple"
                mode="full"
                showChrome={false}
                emotionOverride="speaking"
                interactive={false}
                syncPersona={false}
                className="h-full min-h-0 border border-white/10 bg-transparent shadow-none"
                avatarClassName="h-[110%] max-w-[42rem]"
              />
            </div>
          </div>
        </div>
      </section>

      <section className="relative mx-auto grid max-w-7xl gap-4 px-4 pb-12 sm:px-6 lg:grid-cols-3 lg:px-8">
        {features.map((feature) => (
          <PremiumPanel key={feature.title} className="border-white/12 bg-white/10 p-5 text-white">
            <feature.icon className="h-5 w-5 text-[#c9b8ff]" />
            <h2 className="mt-4 text-xl font-semibold">{feature.title}</h2>
            <p className="mt-2 text-sm leading-6 text-white/58">{feature.copy}</p>
          </PremiumPanel>
        ))}
      </section>
    </main>
  );
}

function TrustMetric({
  icon: Icon,
  label,
  value,
}: {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  value: string;
}) {
  return (
    <div className="rounded-[1.1rem] border border-white/12 bg-white/10 p-3 shadow-sm backdrop-blur">
      <Icon className="h-4 w-4 text-[#c9b8ff]" />
      <p className="mt-2 text-2xl font-semibold">{value}</p>
      <p className="text-xs text-white/52">{label}</p>
    </div>
  );
}
