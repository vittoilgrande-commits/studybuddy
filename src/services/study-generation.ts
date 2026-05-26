import "server-only";
import { z } from "zod";
import { createAdminClient } from "@/lib/supabase/admin";
import { getOpenAIClient } from "@/services/openai";

export const quizQuestionSchema = z.object({
  id: z.string(),
  question: z.string(),
  options: z.array(z.string()).length(4),
  answerIndex: z.number().int().min(0).max(3),
  explanation: z.string(),
  topic: z.string(),
});

export const quizPayloadSchema = z.object({
  questions: z.array(quizQuestionSchema).min(3).max(8),
});

export const flashcardSchema = z.object({
  front: z.string(),
  back: z.string(),
  topic: z.string(),
});

export const flashcardPayloadSchema = z.object({
  flashcards: z.array(flashcardSchema).min(4).max(12),
});

export type QuizQuestion = z.infer<typeof quizQuestionSchema>;

export async function getMaterialStudyContext(materialId: string) {
  const { data, error } = await createAdminClient()
    .from("chunks")
    .select("content")
    .eq("material_id", materialId)
    .order("chunk_index", { ascending: true })
    .limit(12);

  if (error) {
    throw new Error(error.message);
  }

  return (data ?? []).map((chunk) => chunk.content).join("\n\n").slice(0, 12000);
}

export async function generateQuizQuestions(materialTitle: string, context: string, mode: "practice" | "exam") {
  const prompt = [
    `Create a ${mode} quiz for this study material.`,
    "Return strict JSON with this shape:",
    '{"questions":[{"id":"q1","question":"...","options":["A","B","C","D"],"answerIndex":0,"explanation":"...","topic":"..."}]}',
    "Make 5 questions. Use only the context. Keep explanations short.",
    `Material: ${materialTitle}`,
    context,
  ].join("\n\n");

  const response = await getOpenAIClient().chat.completions.create({
    model: "gpt-4o-mini",
    response_format: { type: "json_object" },
    messages: [{ role: "user", content: prompt }],
  });
  const text = response.choices[0]?.message.content;

  if (!text) {
    throw new Error("Quiz generation returned no content.");
  }

  return quizPayloadSchema.parse(JSON.parse(text)).questions;
}

export async function generateFlashcards(materialTitle: string, context: string) {
  const prompt = [
    "Create flashcards for this study material.",
    "Return strict JSON with this shape:",
    '{"flashcards":[{"front":"...","back":"...","topic":"..."}]}',
    "Make 8 flashcards. Use only the context. Keep cards short and useful on mobile.",
    `Material: ${materialTitle}`,
    context,
  ].join("\n\n");

  const response = await getOpenAIClient().chat.completions.create({
    model: "gpt-4o-mini",
    response_format: { type: "json_object" },
    messages: [{ role: "user", content: prompt }],
  });
  const text = response.choices[0]?.message.content;

  if (!text) {
    throw new Error("Flashcard generation returned no content.");
  }

  return flashcardPayloadSchema.parse(JSON.parse(text)).flashcards;
}
