export interface RealtimeStudyInput {
  personaKey: string | null;
  materialTitle: string;
  context: string;
}

export interface RealtimeSessionConfig {
  model: string;
  voice: string;
  temperature: number;
  instructions: string;
  turnDetection: "server_vad" | "manual";
}

