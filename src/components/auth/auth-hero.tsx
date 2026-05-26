import { BookOpen, Mic, Sparkles } from "lucide-react";
import { AvatarStage } from "@/components/avatar/avatar-stage";
import { PremiumPanel } from "@/components/premium/premium-panel";

export function AuthHero() {
  return (
    <section className="relative hidden min-h-[42rem] overflow-hidden lg:block">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_36%_10%,rgba(255,230,190,0.42),transparent_30%),radial-gradient(circle_at_72%_26%,rgba(139,108,255,0.38),transparent_32%),linear-gradient(135deg,#101426_0%,#20172e_48%,#43251f_100%)]" />
      <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(255,255,255,0.06),rgba(3,6,18,0.42))]" />
      <div className="absolute left-8 top-8 z-10">
        <p className="text-4xl font-semibold tracking-normal text-white">
          Study<span className="text-[#7c5cff]">Buddy</span>
        </p>
        <p className="mt-3 max-w-xs text-sm leading-6 text-white/62">
          Entra nella tua stanza e studia con un compagno che ascolta, spiega e tiene il ritmo.
        </p>
      </div>

      <div className="absolute inset-x-8 bottom-12 top-40">
        <AvatarStage
          avatarStyle="senpai-calm"
          mode="full"
          showChrome={false}
          emotionOverride="listening"
          className="h-full border border-white/10 bg-white/0 shadow-none"
          interactive={false}
          syncPersona={false}
        />
      </div>

      <PremiumPanel className="absolute bottom-9 left-9 z-10 max-w-xs border-white/12 bg-[#101426]/68 p-4 text-white">
        <div className="flex items-start gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#eee3ff] text-[#6b55e7]">
            <Sparkles className="h-5 w-5" />
          </span>
          <div>
            <p className="font-semibold">Studiare con presenza</p>
            <p className="mt-1 text-sm leading-6 text-white/58">
              L&apos;avatar resta al centro: voce, PDF, quiz e focus partono da lui.
            </p>
          </div>
        </div>
      </PremiumPanel>

      <div className="absolute right-8 top-10 z-10 flex gap-2">
        <span className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-white/12 bg-white/10 text-[#c9b8ff] shadow-sm backdrop-blur">
          <Mic className="h-5 w-5" />
        </span>
        <span className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-white/12 bg-white/10 text-[#c9b8ff] shadow-sm backdrop-blur">
          <BookOpen className="h-5 w-5" />
        </span>
      </div>
    </section>
  );
}

export function AuthHeroMini() {
  return (
    <section className="mb-6 overflow-hidden rounded-[1.35rem] border border-white/12 bg-[#101426]/48 p-3 shadow-[0_20px_60px_rgba(0,0,0,0.24)] backdrop-blur-xl lg:hidden">
      <div className="h-52 overflow-hidden rounded-[1rem]">
        <AvatarStage
          avatarStyle="senpai-calm"
          mode="compact"
          showChrome
          emotionOverride="speaking"
          interactive={false}
          syncPersona={false}
          className="h-full min-h-0 border border-white/10 bg-transparent shadow-none"
        />
      </div>
    </section>
  );
}
