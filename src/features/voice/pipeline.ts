import type { VoiceConnectionState, VoicePipelineEvent } from "@/features/voice/types";

const stateEvents: Record<VoiceConnectionState, VoicePipelineEvent> = {
  idle: {
    state: "idle",
    subtitle: "Pronto quando vuoi.",
    waveformIntensity: 0.16,
    avatarSignal: "recover",
  },
  "requesting-permission": {
    state: "requesting-permission",
    subtitle: "Attivo il microfono.",
    waveformIntensity: 0.24,
    avatarSignal: "listen",
  },
  listening: {
    state: "listening",
    subtitle: "Ti ascolto.",
    waveformIntensity: 0.72,
    avatarSignal: "listen",
  },
  transcribing: {
    state: "transcribing",
    subtitle: "Sto capendo quello che hai detto.",
    waveformIntensity: 0.48,
    avatarSignal: "think",
  },
  thinking: {
    state: "thinking",
    subtitle: "Ci penso un attimo.",
    waveformIntensity: 0.38,
    avatarSignal: "think",
  },
  speaking: {
    state: "speaking",
    subtitle: "Ti rispondo.",
    waveformIntensity: 0.92,
    avatarSignal: "speak",
  },
  interrupted: {
    state: "interrupted",
    subtitle: "Mi fermo, dimmi pure.",
    waveformIntensity: 0.5,
    avatarSignal: "interrupt",
  },
  error: {
    state: "error",
    subtitle: "La voce non e' disponibile, continuo in chat.",
    waveformIntensity: 0.12,
    avatarSignal: "recover",
  },
};

export function getVoicePipelineEvent(state: VoiceConnectionState): VoicePipelineEvent {
  return stateEvents[state];
}

