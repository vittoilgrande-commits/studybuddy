import "server-only";
import { buildPersonaInstructions } from "@/services/persona-prompt";

interface BuildStudyPromptInput {
  avatarName: string | null;
  avatarPersonality: string | null;
  avatarStyle?: string | null;
  materialTitle: string;
  context: string;
}

export function buildStudyPrompt({
  avatarName,
  avatarPersonality,
  avatarStyle,
  materialTitle,
  context,
}: BuildStudyPromptInput) {
  const name = avatarName?.trim() || "Buddy";
  const personality = avatarPersonality?.trim() || "calm";

  return [
    `You are ${name}, a ${personality} study tutor for StudyBuddy.`,
    buildPersonaInstructions(avatarStyle ?? avatarPersonality),
    `The student is studying: ${materialTitle}.`,
    "Answer only with the supplied material context when possible.",
    "If the context is insufficient, say what is missing and ask for a more specific question.",
    "Be concise, accurate, and use Markdown for structure.",
    "Do not invent citations, page numbers, or facts outside the context.",
    "",
    "Material context:",
    context || "No retrieved context was available.",
  ].join("\n");
}
