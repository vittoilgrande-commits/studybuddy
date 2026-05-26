import type { AvatarEmotion, AvatarMotionIntensity, AvatarMotionProfile, AvatarRuntimeState } from "@/features/avatar/types";

const motionProfiles: Record<AvatarMotionIntensity, AvatarMotionProfile> = {
  calm: {
    breathingDuration: 4.8,
    blinkInterval: [3.4, 6.2],
    floatDistance: 5,
    expressionIntensity: 0.42,
    lipSyncGain: 0.72,
  },
  balanced: {
    breathingDuration: 4.1,
    blinkInterval: [2.8, 5.6],
    floatDistance: 7,
    expressionIntensity: 0.58,
    lipSyncGain: 0.86,
  },
  expressive: {
    breathingDuration: 3.3,
    blinkInterval: [2.2, 4.8],
    floatDistance: 10,
    expressionIntensity: 0.78,
    lipSyncGain: 1,
  },
  strict: {
    breathingDuration: 5.4,
    blinkInterval: [3.7, 6.7],
    floatDistance: 3,
    expressionIntensity: 0.36,
    lipSyncGain: 0.64,
  },
};

export function getAvatarMotionProfile(intensity: AvatarMotionIntensity): AvatarMotionProfile {
  return motionProfiles[intensity];
}

export function reduceAvatarState(
  state: AvatarRuntimeState,
  event:
    | { type: "VOICE_CONNECTED" }
    | { type: "VOICE_DISCONNECTED" }
    | { type: "USER_SPEAKING" }
    | { type: "AI_THINKING" }
    | { type: "AI_SPEAKING" }
    | { type: "ANSWER_CORRECT" }
    | { type: "ANSWER_NEEDS_WORK" }
    | { type: "FOCUS_STARTED" }
    | { type: "FOCUS_IDLE" }
    | { type: "FULLSCREEN_TOGGLED"; value: boolean },
): AvatarRuntimeState {
  const now = new Date().toISOString();

  switch (event.type) {
    case "VOICE_CONNECTED":
      return { ...state, isVoiceConnected: true, emotion: "listening", lastInteractionAt: now };
    case "VOICE_DISCONNECTED":
      return { ...state, isVoiceConnected: false, emotion: "idle", lastInteractionAt: now };
    case "USER_SPEAKING":
      return { ...state, emotion: "listening", lastInteractionAt: now };
    case "AI_THINKING":
      return { ...state, emotion: "thinking", lastInteractionAt: now };
    case "AI_SPEAKING":
      return { ...state, emotion: "speaking", lastInteractionAt: now };
    case "ANSWER_CORRECT":
      return { ...state, emotion: "celebrating", lastInteractionAt: now };
    case "ANSWER_NEEDS_WORK":
      return { ...state, emotion: "correcting", lastInteractionAt: now };
    case "FOCUS_STARTED":
      return { ...state, emotion: "focus", lastInteractionAt: now };
    case "FOCUS_IDLE":
      return { ...state, emotion: "sleepy", lastInteractionAt: now };
    case "FULLSCREEN_TOGGLED":
      return { ...state, isFullscreen: event.value, lastInteractionAt: now };
  }
}

