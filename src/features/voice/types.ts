export type VoiceConnectionState =
  | "idle"
  | "requesting-permission"
  | "listening"
  | "transcribing"
  | "thinking"
  | "speaking"
  | "interrupted"
  | "error";

export interface VoiceUsageBudget {
  sttSecondsLimit: number;
  ttsCharactersLimit: number;
}

export interface VoiceTurn {
  id: string;
  role: "user" | "assistant";
  transcript: string;
  startedAt: string;
  endedAt: string | null;
  audioUrl?: string;
}

export interface VoicePipelineEvent {
  state: VoiceConnectionState;
  subtitle: string;
  waveformIntensity: number;
  avatarSignal: "listen" | "think" | "speak" | "interrupt" | "recover";
}

