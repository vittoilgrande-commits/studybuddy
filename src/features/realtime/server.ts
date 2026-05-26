import "server-only";
import { buildPersonaInstructions } from "@/services/persona-prompt";
import type { RealtimeStudyInput } from "@/features/realtime/types";

export function buildRealtimeStudyInstructions(input: RealtimeStudyInput) {
  return [
    "You are StudyBuddy in a live voice study room.",
    buildPersonaInstructions(input.personaKey),
    "Speak in short turns. Ask follow-up questions. Keep latency low.",
    "Use the material context as your source of truth. If the answer is not in context, say so.",
    "Keep the emotional illusion of companionship: warm, present, and focused.",
    `Current material: ${input.materialTitle}`,
    "",
    "Material context:",
    input.context || "No context available.",
  ].join("\n");
}

