"use client";

import { useEffect } from "react";
import Image from "next/image";
import { motion } from "framer-motion";
import {
  BookOpen,
  Glasses,
  GraduationCap,
  Headphones,
  Laptop,
  MessageCircle,
  Palette,
  Sparkles,
  Volume2,
} from "lucide-react";
import { getAvatarMotionProfile, getAvatarPersonalityRuntime, useAvatarStore } from "@/features/avatar";
import type { AvatarEmotion } from "@/features/avatar/types";
import { findCosmetic } from "@/lib/avatar-shop";
import { getAvatarLook } from "@/lib/avatar-catalog";
import { getPersona } from "@/lib/personas";
import { cn } from "@/lib/utils";

interface AvatarStageProps {
  avatarStyle: string;
  avatarOutfit?: string | null;
  avatarAccessory?: string | null;
  avatarRoom?: string | null;
  avatarPalette?: string | null;
  mode?: "compact" | "full";
  className?: string;
  avatarClassName?: string;
  imageClassName?: string;
  showChrome?: boolean;
  emotionOverride?: AvatarEmotion;
  interactive?: boolean;
  syncPersona?: boolean;
}

const emotionCopy: Record<AvatarEmotion, string> = {
  idle: "Pronto",
  listening: "Ti ascolto",
  speaking: "Sto spiegando",
  thinking: "Ci penso",
  celebrating: "Grande",
  correcting: "Preciso",
  focus: "Focus",
  sleepy: "Focus",
};

const accessoryIcons = {
  headphones: Headphones,
  glasses: Glasses,
  book: BookOpen,
  laptop: Laptop,
  cap: GraduationCap,
  potion: Palette,
  none: Sparkles,
};

const faceMaps = {
  "senpai-calm": {
    leftEye: { left: "43%", top: "31%" },
    rightEye: { left: "57%", top: "31%" },
    mouth: { left: "50%", top: "42%" },
    skin: "#e7b58f",
  },
  "sensei-sever": {
    leftEye: { left: "42%", top: "34%" },
    rightEye: { left: "57%", top: "34%" },
    mouth: { left: "50%", top: "45%" },
    skin: "#d8a77f",
  },
  "rival-energetic": {
    leftEye: { left: "42%", top: "34%" },
    rightEye: { left: "57%", top: "34%" },
    mouth: { left: "50%", top: "45%" },
    skin: "#efbc8e",
  },
  motivator: {
    leftEye: { left: "43%", top: "33%" },
    rightEye: { left: "57%", top: "33%" },
    mouth: { left: "50%", top: "44%" },
    skin: "#e9b58d",
  },
  "prof-detail": {
    leftEye: { left: "42%", top: "34%" },
    rightEye: { left: "57%", top: "34%" },
    mouth: { left: "50%", top: "45%" },
    skin: "#e3ad83",
  },
};

const fullFaceMaps: Partial<typeof faceMaps> = {
  "senpai-calm": {
    leftEye: { left: "34.5%", top: "30%" },
    rightEye: { left: "48.5%", top: "30%" },
    mouth: { left: "42.5%", top: "39.5%" },
    skin: "#e7b58f",
  },
};

export function AvatarStage({
  avatarStyle,
  avatarOutfit,
  avatarAccessory,
  avatarRoom,
  avatarPalette,
  mode = "compact",
  className,
  avatarClassName,
  imageClassName,
  showChrome = true,
  emotionOverride,
  interactive = true,
  syncPersona = true,
}: AvatarStageProps) {
  const persona = getPersona(avatarStyle);
  const look = getAvatarLook(persona.key);
  const { state, send, setPersona } = useAvatarStore();
  const runtime = getAvatarPersonalityRuntime(persona.key);
  const motionProfile = getAvatarMotionProfile(runtime.motionIntensity);
  const isFull = mode === "full";
  const selectedRoom = findCosmetic("room", avatarRoom ?? "");
  const selectedOutfit = findCosmetic("outfit", avatarOutfit ?? "");
  const selectedAccessory = findCosmetic("accessory", avatarAccessory ?? look.accessory);
  const selectedPalette = findCosmetic("palette", avatarPalette ?? "");
  const accent = selectedPalette?.color ?? runtime.uiAccent;
  const outfitColor = selectedOutfit?.color ?? look.hoodie;
  const stageBackground =
    selectedRoom?.gradient ??
    "radial-gradient(circle at 48% 10%, rgba(255,245,225,0.92), transparent 26%), radial-gradient(circle at 77% 54%, rgba(139,108,255,0.42), transparent 34%), radial-gradient(circle at 18% 82%, rgba(255,155,88,0.24), transparent 32%), linear-gradient(135deg,#21162a,#2b2038 48%,#4a2f2a)";
  const AccessoryIcon = selectedAccessory ? accessoryIcons[selectedAccessory.id as keyof typeof accessoryIcons] ?? Sparkles : null;
  const emotion = emotionOverride ?? state.emotion;
  const baseFace = faceMaps[persona.key] ?? faceMaps["senpai-calm"];
  const face = isFull ? (fullFaceMaps[persona.key] ?? { ...baseFace, mouth: { ...baseFace.mouth, top: "39.5%" } }) : baseFace;
  const imageSrc = isFull ? look.hero : look.card;
  const shouldTalk = emotion === "speaking";
  const shouldListen = emotion === "listening";
  const shouldCelebrate = emotion === "celebrating";
  const shouldThink = emotion === "thinking";
  const shouldFocus = emotion === "focus" || emotion === "sleepy";

  useEffect(() => {
    if (!syncPersona) {
      return;
    }

    setPersona(persona.key);
  }, [persona.key, setPersona, syncPersona]);

  function cycleMood() {
    if (!interactive) {
      return;
    }

    const nextEvent =
      emotion === "idle"
        ? { type: "AI_THINKING" as const }
        : emotion === "thinking"
          ? { type: "AI_SPEAKING" as const }
          : emotion === "speaking"
            ? { type: "ANSWER_CORRECT" as const }
            : { type: "VOICE_DISCONNECTED" as const };
    send(nextEvent);
  }

  return (
    <div
      onClick={interactive ? cycleMood : undefined}
      onKeyDown={(event) => {
        if (!interactive) {
          return;
        }
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          cycleMood();
        }
      }}
      role={interactive ? "button" : "img"}
      tabIndex={interactive ? 0 : undefined}
      data-testid="animated-avatar-stage"
      className={cn(
        "group relative block w-full overflow-hidden rounded-[1.4rem] text-left outline-none ring-offset-2 focus-visible:ring-2 focus-visible:ring-[#8b6cff]",
        interactive && "cursor-pointer",
        isFull ? "min-h-[28rem] bg-[#191827]" : "h-52 bg-white/18",
        className,
      )}
      aria-label={interactive ? `Avatar interattivo, stato ${emotion}` : `Avatar ${persona.name}, stato ${emotion}`}
    >
      <div className="absolute inset-0" style={{ background: stageBackground }} />
      <motion.div
        className="absolute left-[18%] top-[12%] h-28 w-28 rounded-full blur-3xl"
        style={{ backgroundColor: accent }}
        animate={{ opacity: [0.18, 0.42, 0.18], scale: [0.9, 1.18, 0.9] }}
        transition={{ duration: 5.5, repeat: Infinity, ease: "easeInOut" }}
      />
      <motion.div
        className="absolute bottom-[12%] left-1/2 h-36 w-[58%] -translate-x-1/2 rounded-[100%] opacity-35 blur-3xl"
        style={{ backgroundColor: outfitColor }}
        animate={{ opacity: [0.18, 0.34, 0.18], scaleX: [0.86, 1.08, 0.86] }}
        transition={{ duration: 6.2, repeat: Infinity, ease: "easeInOut" }}
      />
      <motion.div
        className="absolute bottom-[7%] left-1/2 h-24 w-[68%] -translate-x-1/2 rounded-[100%] bg-black/32 blur-2xl"
        animate={{ opacity: [0.22, 0.36, 0.22], scaleX: [0.92, 1.04, 0.92] }}
        transition={{ duration: motionProfile.breathingDuration, repeat: Infinity, ease: "easeInOut" }}
      />

      <motion.div
        className={cn(
          "absolute inset-x-0 bottom-0 mx-auto",
          isFull ? "h-[112%] max-w-[42rem]" : "h-[122%] max-w-[15.5rem]",
          avatarClassName,
        )}
        animate={{
          y: shouldCelebrate ? [-4, -18, -4] : shouldFocus ? [0, -2, 0] : [0, -motionProfile.floatDistance, 0],
          rotate: shouldThink ? [0, -0.7, 0.45, 0] : shouldListen ? [0, 0.4, 0] : [0, 0.25, 0],
          scale: shouldCelebrate ? [1, 1.025, 1] : shouldFocus ? [0.996, 1.004, 0.996] : [1, 1.01, 1],
        }}
        transition={{
          duration: shouldFocus ? motionProfile.breathingDuration + 1.5 : motionProfile.breathingDuration,
          repeat: Infinity,
          ease: "easeInOut",
        }}
      >
        <motion.div
          className={cn("relative h-full w-full", imageClassName)}
          animate={{
            filter: shouldFocus ? "saturate(0.94) brightness(0.94)" : shouldCelebrate ? "saturate(1.12) brightness(1.04)" : "saturate(1) brightness(1)",
          }}
          transition={{ duration: 0.45 }}
        >
          <Image
            src={imageSrc}
            alt=""
            fill
            unoptimized
            sizes={isFull ? "(min-width: 1024px) 42rem, 86vw" : "16rem"}
            className="select-none object-contain object-bottom"
            priority={isFull}
          />

          <BlinkOverlay position={face.leftEye} skin={face.skin} intensity={motionProfile.expressionIntensity} sleepy={emotion === "sleepy"} />
          <BlinkOverlay position={face.rightEye} skin={face.skin} intensity={motionProfile.expressionIntensity} sleepy={emotion === "sleepy"} />
          <MouthOverlay position={face.mouth} accent={accent} emotion={emotion} lipSyncGain={motionProfile.lipSyncGain} />
          <ExpressionOverlay emotion={emotion} accent={accent} />
        </motion.div>
      </motion.div>

      {AccessoryIcon && selectedAccessory && selectedAccessory.id !== "none" ? (
        <motion.div
          className={cn(
            "absolute z-10 inline-flex items-center gap-2 rounded-full border border-white/16 bg-[#0d0b16]/46 px-3 py-2 text-xs font-semibold text-white/82 shadow-[0_18px_48px_rgba(0,0,0,0.22)] backdrop-blur-xl",
            isFull ? "right-6 top-[18%]" : "right-3 top-3",
          )}
          animate={{ y: [0, -5, 0], opacity: [0.82, 1, 0.82], scale: shouldCelebrate ? [1, 1.06, 1] : [1, 1.015, 1] }}
          transition={{ duration: shouldCelebrate ? 1.1 : 4.4, repeat: Infinity, ease: "easeInOut" }}
        >
          <AccessoryIcon className="h-4 w-4" style={{ color: accent }} />
          {isFull ? <span>{selectedAccessory.label}</span> : null}
        </motion.div>
      ) : null}

      <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(255,255,255,0.04),rgba(13,11,22,0.18)_58%,rgba(13,11,22,0.36))]" />
      <motion.div
        className="absolute right-[22%] top-[18%] h-14 w-14 rounded-full bg-white/45 blur-2xl"
        animate={{ opacity: [0.24, 0.52, 0.24], scale: [0.9, 1.18, 0.9] }}
        transition={{ duration: 4.6, repeat: Infinity, ease: "easeInOut" }}
      />
      <motion.div
        aria-hidden="true"
        className="absolute left-1/2 top-[23%] hidden h-10 w-24 -translate-x-1/2 rounded-full bg-white/12 blur-xl md:block"
        animate={{
          opacity: shouldTalk ? [0.18, 0.44, 0.18] : [0.08, 0.18, 0.08],
          y: shouldThink ? [0, -4, 0] : [0, 2, 0],
        }}
        transition={{ duration: shouldTalk ? 0.75 : 4, repeat: Infinity, ease: "easeInOut" }}
      />
      {isFull ? (
        <motion.div
          className="absolute bottom-6 left-1/2 z-10 hidden -translate-x-1/2 items-center gap-1 rounded-full border border-white/15 bg-[#0d0b16]/42 px-3 py-2 shadow-[0_18px_48px_rgba(0,0,0,0.25)] backdrop-blur-xl md:flex"
          animate={{ y: [0, -4, 0], opacity: [0.78, 1, 0.78] }}
          transition={{ duration: 3.8, repeat: Infinity, ease: "easeInOut" }}
        >
          <Volume2 className="mr-1 h-4 w-4 text-white/70" />
          {Array.from({ length: 18 }).map((_, index) => (
            <motion.span
              key={index}
              className="w-1 rounded-full"
              style={{ backgroundColor: accent }}
              animate={{
                height: shouldTalk
                  ? [7, 20 + ((index * 5) % 14), 8]
                  : shouldListen
                    ? [6, 14 + ((index * 3) % 8), 6]
                    : [5, 8, 5],
              }}
              transition={{ duration: shouldTalk ? 0.55 : 1.2, repeat: Infinity, delay: index * 0.025, ease: "easeInOut" }}
            />
          ))}
        </motion.div>
      ) : null}

      {showChrome ? (
        <div className="absolute left-4 top-4 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/76 px-3 py-1.5 text-xs font-medium text-[#2b2521] shadow-sm backdrop-blur">
          <span className="relative h-2.5 w-2.5 rounded-full bg-[#49cf82]">
            <span className="absolute inset-0 animate-ping rounded-full bg-[#49cf82] opacity-55" />
          </span>
          {emotionCopy[emotion] ?? "Pronto"}
        </div>
      ) : null}

      {isFull && showChrome ? (
        <>
          <motion.div
            className="absolute left-6 top-[24%] max-w-[15rem] rounded-[1.15rem] border border-white/60 bg-white/70 p-4 text-sm leading-6 text-[#29231f] shadow-[0_20px_55px_rgba(77,61,47,0.16)] backdrop-blur-xl"
            animate={{ y: [0, -5, 0] }}
            transition={{ duration: 4.8, repeat: Infinity, ease: "easeInOut" }}
          >
            <p>Sono qui con te. Dimmi cosa vuoi capire e lo rendiamo semplice.</p>
          </motion.div>
          <div className="absolute bottom-5 left-5 right-5 flex flex-wrap items-center justify-between gap-3">
            <div className="inline-flex items-center gap-2 rounded-full bg-white/72 px-4 py-2 text-sm font-medium shadow-sm backdrop-blur">
              <Sparkles className="h-4 w-4 text-[#7c5cff]" />
              {runtime.displayName}
            </div>
            <div className="inline-flex items-center gap-2 rounded-full bg-white/72 px-4 py-2 text-sm font-medium shadow-sm backdrop-blur">
              <MessageCircle className="h-4 w-4 text-[#7c5cff]" />
              Tocca per cambiare stato
            </div>
          </div>
        </>
      ) : null}
    </div>
  );
}

function BlinkOverlay({
  position,
  skin,
  intensity,
  sleepy,
}: {
  position: { left: string; top: string };
  skin: string;
  intensity: number;
  sleepy: boolean;
}) {
  return (
    <motion.span
      aria-hidden="true"
      className="pointer-events-none absolute h-[3.2%] w-[8.6%] -translate-x-1/2 -translate-y-1/2 rounded-full blur-[0.5px]"
      style={{ left: position.left, top: position.top, backgroundColor: skin }}
      animate={{ scaleY: sleepy ? [0.8, 1.25, 0.8] : [0, 0, 1.1, 0, 0] }}
      transition={{
        duration: sleepy ? 4.8 : 5.4 - intensity,
        repeat: Infinity,
        times: sleepy ? undefined : [0, 0.9, 0.925, 0.95, 1],
        ease: "easeInOut",
      }}
    />
  );
}

function MouthOverlay({
  position,
  accent,
  emotion,
  lipSyncGain,
}: {
  position: { left: string; top: string };
  accent: string;
  emotion: AvatarEmotion;
  lipSyncGain: number;
}) {
  const speaking = emotion === "speaking";
  const listening = emotion === "listening";

  if (!speaking && emotion !== "celebrating" && !listening) {
    return null;
  }

  return (
    <motion.span
      aria-hidden="true"
      className="pointer-events-none absolute h-[0.72%] w-[5.4%] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#5a2a27] shadow-[0_0_18px_rgba(255,255,255,0.12)] mix-blend-multiply"
      style={{ left: position.left, top: position.top }}
      animate={{
        scaleX: speaking ? [0.75, 1.08, 0.82, 1.16, 0.78] : emotion === "celebrating" ? [0.9, 1.18, 0.9] : [0.82, 0.92, 0.82],
        scaleY: speaking ? [0.38, 1.55 * lipSyncGain, 0.72, 1.85 * lipSyncGain, 0.42] : listening ? [0.28, 0.52, 0.28] : [0.38, 0.58, 0.38],
        opacity: listening ? 0.22 : 0.46,
        boxShadow: speaking ? `0 0 18px ${accent}66` : "0 0 10px rgba(255,255,255,0.12)",
      }}
      transition={{ duration: speaking ? 0.72 : 3.2, repeat: Infinity, ease: "easeInOut" }}
    />
  );
}

function ExpressionOverlay({ emotion, accent }: { emotion: AvatarEmotion; accent: string }) {
  if (emotion === "celebrating") {
    return (
      <div className="pointer-events-none absolute inset-0">
        {Array.from({ length: 8 }).map((_, index) => (
          <motion.span
            key={index}
            className="absolute h-2 w-2 rounded-full"
            style={{
              left: `${24 + index * 7}%`,
              top: `${20 + (index % 3) * 13}%`,
              backgroundColor: index % 2 ? "#ffd166" : accent,
            }}
            animate={{ y: [0, -18, 0], opacity: [0, 1, 0], scale: [0.7, 1.25, 0.7] }}
            transition={{ duration: 1.4, repeat: Infinity, delay: index * 0.08, ease: "easeInOut" }}
          />
        ))}
      </div>
    );
  }

  if (emotion === "thinking") {
    return (
      <motion.span
        aria-hidden="true"
        className="pointer-events-none absolute right-[28%] top-[18%] flex gap-1 rounded-full border border-white/25 bg-white/25 px-2 py-1 backdrop-blur"
        animate={{ y: [0, -5, 0], opacity: [0.62, 1, 0.62] }}
        transition={{ duration: 1.6, repeat: Infinity, ease: "easeInOut" }}
      >
        {[0, 1, 2].map((item) => (
          <motion.i
            key={item}
            className="h-1.5 w-1.5 rounded-full"
            style={{ backgroundColor: accent }}
            animate={{ scale: [0.6, 1.15, 0.6] }}
            transition={{ duration: 0.8, repeat: Infinity, delay: item * 0.12, ease: "easeInOut" }}
          />
        ))}
      </motion.span>
    );
  }

  if (emotion === "correcting") {
    return <span aria-hidden="true" className="pointer-events-none absolute inset-x-[34%] top-[37%] h-px bg-[#5a2a27]/60" />;
  }

  return null;
}
