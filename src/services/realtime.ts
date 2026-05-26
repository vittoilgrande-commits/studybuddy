import "server-only";
import { buildRealtimeStudyInstructions } from "@/features/realtime/server";

export function buildRealtimeInstructions(input: {
  personaKey: string | null;
  materialTitle: string;
  context: string;
}) {
  return buildRealtimeStudyInstructions(input);
}
