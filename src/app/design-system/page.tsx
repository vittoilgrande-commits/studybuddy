import Link from "next/link";
import { BookOpen, Keyboard, Mic, Target, Upload } from "lucide-react";
import { AvatarStage } from "@/components/avatar/avatar-stage";
import { FloatingDock } from "@/components/premium/floating-dock";
import { PremiumButton } from "@/components/premium/premium-button";
import { PremiumInput } from "@/components/premium/premium-input";
import { PremiumPanel } from "@/components/premium/premium-panel";
import { PremiumSkeleton } from "@/components/premium/premium-skeleton";
import { VoiceStatePill } from "@/components/premium/voice-state-pill";
import { VoiceWave } from "@/components/premium/voice-wave";
import { avatarStates, premiumColors, premiumGradients, spacingScale, typographyScale } from "@/lib/design-system";

const dockItems = [
  { label: "Carica", href: "/dashboard/materials/upload", icon: Upload },
  { label: "Scrivi", href: "/dashboard/materials", icon: Keyboard },
  { label: "Voce", href: "/dashboard/study/live", icon: Mic },
  { label: "Test", href: "/dashboard/games", icon: Target },
  { label: "Ripasso", href: "/dashboard/materials", icon: BookOpen },
];

export const metadata = {
  title: "Design System",
};

export default function DesignSystemPage() {
  return (
    <main className="min-h-screen bg-[#f7f1eb] px-6 py-8 text-[#191514]">
      <div className="mx-auto max-w-7xl space-y-8">
        <header className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-sm text-muted-foreground">StudyBuddy Design System</p>
            <h1 className="mt-2 text-5xl font-semibold tracking-normal">Alive but calm.</h1>
            <p className="mt-3 max-w-2xl text-lg text-muted-foreground">
              Premium primitives for an avatar-first AI study companion. This page is the visual contract for the product.
            </p>
          </div>
          <PremiumButton asChild variant="glass">
            <Link href="/dashboard">Open app</Link>
          </PremiumButton>
        </header>

        <section className="grid gap-5 lg:grid-cols-[1.1fr_0.9fr]">
          <PremiumPanel className="overflow-hidden p-6">
            <div className="grid gap-5 md:grid-cols-[1fr_18rem]">
              <div>
                <h2 className="text-3xl font-semibold tracking-normal">Avatar container</h2>
                <p className="mt-2 text-muted-foreground">The avatar is a living surface, not an icon or mascot.</p>
                <div className="mt-5 flex flex-wrap gap-3">
                  <VoiceStatePill state="idle" />
                  <VoiceStatePill state="listening" />
                  <VoiceStatePill state="speaking" />
                </div>
              </div>
              <AvatarStage avatarStyle="senpai-calm" />
            </div>
          </PremiumPanel>

          <PremiumPanel className="p-6">
            <h2 className="text-2xl font-semibold">Motion states</h2>
            <div className="mt-4 flex flex-wrap gap-2">
              {avatarStates.map((state) => (
                <span key={state} className="rounded-full bg-white/72 px-3 py-2 text-sm shadow-sm">
                  {state}
                </span>
              ))}
            </div>
            <div className="mt-6 rounded-[1rem] bg-white/62 p-4">
              <VoiceWave bars={34} />
            </div>
          </PremiumPanel>
        </section>

        <section className="grid gap-5 lg:grid-cols-3">
          <PremiumPanel className="p-6 lg:col-span-2">
            <h2 className="text-2xl font-semibold">Colors</h2>
            <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {premiumColors.map((color) => (
                <div key={color.name} className="rounded-[1rem] bg-white/62 p-3">
                  <div className="h-20 rounded-[0.8rem]" style={{ backgroundColor: color.value }} />
                  <p className="mt-3 font-medium">{color.name}</p>
                  <p className="text-sm text-muted-foreground">{color.value}</p>
                </div>
              ))}
            </div>
          </PremiumPanel>

          <PremiumPanel className="p-6">
            <h2 className="text-2xl font-semibold">Gradients</h2>
            <div className="mt-5 space-y-3">
              {premiumGradients.map((gradient) => (
                <div key={gradient} className="h-20 rounded-[1rem]" style={{ background: gradient }} />
              ))}
            </div>
          </PremiumPanel>
        </section>

        <section className="grid gap-5 lg:grid-cols-2">
          <PremiumPanel className="p-6">
            <h2 className="text-2xl font-semibold">Typography</h2>
            <div className="mt-5 space-y-5">
              {typographyScale.map((item) => (
                <div key={item.token}>
                  <p className={item.className}>{item.token}</p>
                  <p className="text-sm text-muted-foreground">{item.use}</p>
                </div>
              ))}
            </div>
          </PremiumPanel>

          <PremiumPanel className="p-6">
            <h2 className="text-2xl font-semibold">Controls</h2>
            <div className="mt-5 flex flex-wrap gap-3">
              <PremiumButton>Primary</PremiumButton>
              <PremiumButton variant="glass">Glass</PremiumButton>
              <PremiumButton variant="quiet">Quiet</PremiumButton>
              <PremiumButton variant="danger">End session</PremiumButton>
            </div>
            <div className="mt-5 grid gap-3">
              <PremiumInput placeholder="Ask StudyBuddy anything..." />
              <PremiumSkeleton className="h-12" />
              <PremiumSkeleton className="h-24" />
            </div>
          </PremiumPanel>
        </section>

        <PremiumPanel className="p-6">
          <h2 className="text-2xl font-semibold">Floating dock</h2>
          <div className="mt-5 flex justify-center">
            <FloatingDock items={dockItems} />
          </div>
        </PremiumPanel>

        <PremiumPanel className="p-6">
          <h2 className="text-2xl font-semibold">Spacing rhythm</h2>
          <div className="mt-5 grid gap-3 sm:grid-cols-4">
            {spacingScale.map(([name, value]) => (
              <div key={name} className="rounded-[1rem] bg-white/62 p-4">
                <div className="rounded-md bg-[#7c5cff]" style={{ height: value }} />
                <p className="mt-3 font-medium">{name}</p>
                <p className="text-sm text-muted-foreground">{value}</p>
              </div>
            ))}
          </div>
        </PremiumPanel>
      </div>
    </main>
  );
}
