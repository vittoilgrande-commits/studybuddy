import type { PersonaKey } from "@/lib/personas";
import type { AvatarMotionIntensity } from "@/features/avatar/types";

export interface AvatarPersonalityRuntime {
  personaKey: PersonaKey;
  displayName: string;
  motionIntensity: AvatarMotionIntensity;
  encouragementStyle: string;
  correctionStyle: string;
  voicePacing: "slow" | "natural" | "fast";
  uiAccent: string;
}

export const avatarPersonalities: Record<PersonaKey, AvatarPersonalityRuntime> = {
  "senpai-calm": {
    personaKey: "senpai-calm",
    displayName: "Senpai Calmo",
    motionIntensity: "calm",
    encouragementStyle: "warm, reassuring, patient",
    correctionStyle: "gentle step-by-step rebuild",
    voicePacing: "slow",
    uiAccent: "#7c5cff",
  },
  "sensei-sever": {
    personaKey: "sensei-sever",
    displayName: "Sensei Rigoroso",
    motionIntensity: "strict",
    encouragementStyle: "earned praise, precise standards",
    correctionStyle: "direct correction with exact missing criteria",
    voicePacing: "natural",
    uiAccent: "#27272a",
  },
  "rival-energetic": {
    personaKey: "rival-energetic",
    displayName: "Rival Energico",
    motionIntensity: "expressive",
    encouragementStyle: "competitive momentum and short challenges",
    correctionStyle: "turn mistakes into quick rematches",
    voicePacing: "fast",
    uiAccent: "#f97316",
  },
  motivator: {
    personaKey: "motivator",
    displayName: "Mentor Supportiva",
    motionIntensity: "expressive",
    encouragementStyle: "celebratory, empathic, confidence-building",
    correctionStyle: "normalize mistakes and give one next action",
    voicePacing: "natural",
    uiAccent: "#54c98b",
  },
  "prof-detail": {
    personaKey: "prof-detail",
    displayName: "Prof. Puntiglioso",
    motionIntensity: "balanced",
    encouragementStyle: "measured praise for complete reasoning",
    correctionStyle: "structured critique with missing assumptions",
    voicePacing: "natural",
    uiAccent: "#3b82f6",
  },
};

export function getAvatarPersonalityRuntime(personaKey: PersonaKey): AvatarPersonalityRuntime {
  return avatarPersonalities[personaKey];
}

