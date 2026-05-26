import "server-only";
import { z } from "zod";
import { buildPersonaInstructions } from "@/services/persona-prompt";
import { getOpenAIClient } from "@/services/openai";

export const oralTurnSchema = z.object({
  question: z.string(),
  feedback: z.string(),
  score: z.number().int().min(0).max(100),
  topic: z.string(),
  nextQuestion: z.string(),
  passed: z.boolean(),
});

export type OralExamTurn = z.infer<typeof oralTurnSchema>;

export async function startOralExam(materialTitle: string, context: string, personaKey: string | null) {
  const prompt = [
    buildPersonaInstructions(personaKey),
    "Start an oral exam. Ask one direct spoken question about the material.",
    "Return strict JSON: {\"question\":\"...\",\"topic\":\"...\"}",
    `Material: ${materialTitle}`,
    context,
  ].join("\n\n");

  const response = await getOpenAIClient().chat.completions.create({
    model: "gpt-4o-mini",
    response_format: { type: "json_object" },
    messages: [{ role: "user", content: prompt }],
  });
  const content = response.choices[0]?.message.content;

  if (!content) {
    throw new Error("Oral exam returned no question.");
  }

  return z.object({ question: z.string(), topic: z.string() }).parse(JSON.parse(content));
}

export async function evaluateOralAnswer(input: {
  materialTitle: string;
  context: string;
  personaKey: string | null;
  question: string;
  answer: string;
}) {
  const prompt = [
    buildPersonaInstructions(input.personaKey),
    "Evaluate the student's oral answer. Be specific and theatrical according to the persona.",
    "Return strict JSON with this exact shape:",
    "{\"question\":\"original question\",\"feedback\":\"short correction\",\"score\":0,\"topic\":\"topic\",\"nextQuestion\":\"next oral question\",\"passed\":false}",
    "Pass only when the answer is materially correct and complete enough for an oral exam.",
    `Material: ${input.materialTitle}`,
    `Question: ${input.question}`,
    `Student answer: ${input.answer}`,
    input.context,
  ].join("\n\n");

  const response = await getOpenAIClient().chat.completions.create({
    model: "gpt-4o-mini",
    response_format: { type: "json_object" },
    messages: [{ role: "user", content: prompt }],
  });
  const content = response.choices[0]?.message.content;

  if (!content) {
    throw new Error("Oral exam evaluation returned no content.");
  }

  return oralTurnSchema.parse(JSON.parse(content));
}
