import "server-only";
import { getPersona } from "@/lib/personas";

export function buildPersonaInstructions(personaKey: string | null | undefined) {
  const persona = getPersona(personaKey);

  return [
    `Persona: ${persona.name}.`,
    `Voice direction: pitch ${persona.pitch}, rate ${persona.rate}, emotion ${persona.emotion}.`,
    `Behavior: ${persona.behavior}`,
    `Dialogue style example: "${persona.sample}"`,
  ].join("\n");
}
