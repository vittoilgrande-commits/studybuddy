import type { PersonaKey } from "@/lib/personas";

export type AvatarEmotion =
  | "idle"
  | "listening"
  | "speaking"
  | "thinking"
  | "celebrating"
  | "correcting"
  | "focus"
  | "sleepy";

export type AvatarMotionIntensity = "calm" | "balanced" | "expressive" | "strict";

export interface AvatarRuntimeState {
  personaKey: PersonaKey;
  emotion: AvatarEmotion;
  isFullscreen: boolean;
  isVoiceConnected: boolean;
  lastInteractionAt: string | null;
}

export interface AvatarMotionProfile {
  breathingDuration: number;
  blinkInterval: [number, number];
  floatDistance: number;
  expressionIntensity: number;
  lipSyncGain: number;
}

export interface AvatarCustomization {
  outfit: string;
  accessory: string;
  room: string;
  palette: string;
}

