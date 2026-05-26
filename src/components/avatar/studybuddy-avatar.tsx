"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { Expand, MessageCircle, Mic, Settings, Sparkles } from "lucide-react";
import { AvatarStage } from "@/components/avatar/avatar-stage";
import { Button } from "@/components/ui/button";
import { useAvatarStore } from "@/features/avatar";
import { getPersona } from "@/lib/personas";
import { cn } from "@/lib/utils";

interface StudyBuddyAvatarProps {
  avatarName: string;
  avatarStyle: string;
  avatarOutfit?: string | null;
  avatarAccessory?: string | null;
  avatarRoom?: string | null;
  avatarPalette?: string | null;
  studyGoal: string | null;
}

export function StudyBuddyAvatar({
  avatarName,
  avatarStyle,
  avatarOutfit,
  avatarAccessory,
  avatarRoom,
  avatarPalette,
  studyGoal,
}: StudyBuddyAvatarProps) {
  const persona = getPersona(avatarStyle);
  const { state } = useAvatarStore();
  const statusCopy = {
    idle: "Pronto",
    listening: "Ti ascolto",
    speaking: "Sta parlando",
    thinking: "Sta pensando",
    celebrating: "Celebra",
    correcting: "Corregge",
    focus: "Focus",
    sleepy: "In silenzio",
  }[state.emotion];

  return (
    <>
      <motion.aside
        className="fixed bottom-4 right-4 z-50 hidden w-[15rem] max-w-[calc(100vw-2rem)] lg:block xl:w-[16rem]"
        initial={{ opacity: 0, y: 18, scale: 0.96 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.35, ease: "easeOut" }}
      >
        <div className="overflow-hidden rounded-[1.25rem] border border-white/15 bg-[#101426]/78 text-white shadow-[0_24px_70px_rgba(3,6,18,0.32)] backdrop-blur-xl">
          <div className="relative overflow-hidden p-3">
            <div className="absolute right-3 top-3 z-20 rounded-full border border-white/10 bg-white/10 px-2 py-1 text-xs text-white/78 shadow-sm backdrop-blur">
              {persona.emotion}
            </div>
            <div className="mb-2">
              <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/10 px-2.5 py-1 text-xs text-[#c9b8ff] shadow-sm backdrop-blur">
                <Sparkles className="h-3.5 w-3.5" />
                Avatar online
              </div>
              <h2 className="text-xl font-semibold tracking-normal">{avatarName}</h2>
              <p className="mt-1 text-sm text-white/62">{persona.name}</p>
            </div>
            <div className="relative h-40 overflow-hidden rounded-[1rem] border border-white/12 bg-white/10 shadow-inner">
              <AvatarStage
                avatarStyle={persona.key}
                avatarOutfit={avatarOutfit}
                avatarAccessory={avatarAccessory}
                avatarRoom={avatarRoom}
                avatarPalette={avatarPalette}
                mode="compact"
                showChrome={false}
                className="h-full rounded-[1rem] border-0 bg-transparent"
                emotionOverride={state.emotion}
                interactive={false}
              />
              <span
                className={cn(
                  "absolute left-3 top-3 inline-flex items-center gap-2 rounded-full border border-white/15 bg-[#0d1020]/60 px-2.5 py-1 text-xs font-medium shadow-sm backdrop-blur",
                  state.isVoiceConnected && "border-[#8b6cff]/40 bg-[#241c46]/70",
                )}
              >
                <span className={cn("h-2.5 w-2.5 rounded-full bg-[#49cf82]", state.isVoiceConnected && "animate-pulse bg-[#8b6cff]")} />
                {statusCopy}
              </span>
            </div>
          </div>
          <div className="space-y-3 p-3">
            <p className="line-clamp-2 text-sm text-white/64">
              {studyGoal ?? "Pronto per una sessione studio guidata."}
            </p>
            <div className="grid grid-cols-4 gap-2">
              <Button asChild size="sm" variant="outline" title="Avatar fullscreen">
                <Link href="/dashboard/avatar">
                  <Expand className="h-4 w-4" />
                </Link>
              </Button>
              <Button asChild size="sm" variant="outline">
                <Link href="/dashboard/materials">
                  <MessageCircle className="h-4 w-4" />
                </Link>
              </Button>
              <Button asChild size="sm" variant="outline">
                <Link href="/dashboard/study/live">
                  <Mic className="h-4 w-4" />
                </Link>
              </Button>
              <Button asChild size="sm" variant="outline">
                <Link href="/dashboard/settings">
                  <Settings className="h-4 w-4" />
                </Link>
              </Button>
            </div>
          </div>
        </div>
      </motion.aside>

      <motion.div
        className="fixed bottom-4 right-4 z-50 lg:hidden"
        initial={{ opacity: 0, y: 12, scale: 0.95 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.3, ease: "easeOut" }}
      >
        <Link
          href="/dashboard/study/live"
          className="flex items-center gap-2 rounded-full border border-white/20 bg-[#101426]/82 p-2 pr-3 text-sm font-medium text-white shadow-[0_18px_50px_rgba(3,6,18,0.30)] backdrop-blur-xl"
          aria-label={`Parla con ${avatarName}`}
        >
          <span className="relative h-11 w-11 overflow-hidden rounded-full bg-[#21172b]">
            <AvatarStage
              avatarStyle={persona.key}
              avatarOutfit={avatarOutfit}
              avatarAccessory={avatarAccessory}
              avatarRoom={avatarRoom}
              avatarPalette={avatarPalette}
              mode="compact"
              showChrome={false}
              className="h-11 min-h-0 rounded-full border-0"
              avatarClassName="h-[132%] max-w-[4rem]"
              emotionOverride={state.emotion}
              interactive={false}
            />
            <span className={cn("absolute bottom-0.5 right-0.5 h-3 w-3 rounded-full border-2 border-white bg-[#49cf82]", state.isVoiceConnected && "bg-[#8b6cff]")} />
          </span>
          <span className="hidden sm:block">{avatarName}</span>
          <Mic className="h-4 w-4 text-[#7c5cff]" />
        </Link>
      </motion.div>
    </>
  );
}
