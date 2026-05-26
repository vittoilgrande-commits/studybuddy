import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { verifyQuizToken } from "@/services/quiz-token";
import { syncProgression } from "@/services/progression";
import type { Json } from "@/types/database";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const supabase = await createClient();
  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError || !user) {
    return NextResponse.json({ error: "You must be signed in to save quiz attempts." }, { status: 401 });
  }

  const body = (await request.json().catch(() => null)) as {
    materialId?: string;
    mode?: "practice" | "exam";
    quizToken?: string;
    answers?: Record<string, number>;
  } | null;
  const mode = body?.mode === "exam" ? "exam" : "practice";

  if (!body?.materialId || !body.quizToken || !body.answers) {
    return NextResponse.json({ error: "Missing attempt payload." }, { status: 400 });
  }

  const { data: material } = await supabase
    .from("materials")
    .select("id")
    .eq("id", body.materialId)
    .eq("user_id", user.id)
    .single();

  if (!material) {
    return NextResponse.json({ error: "Material not found." }, { status: 404 });
  }

  let verifiedQuiz;

  try {
    verifiedQuiz = verifyQuizToken(body.quizToken, {
      userId: user.id,
      materialId: material.id,
      mode,
    });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Quiz non valido. Rigeneralo." },
      { status: 400 },
    );
  }

  const questions = verifiedQuiz.questions;
  const answers = sanitizeAnswers(body.answers);
  const correct = questions.filter((question) => answers[question.id] === question.answerIndex).length;
  const score = questions.length > 0 ? Math.round((correct / questions.length) * 100) : 0;
  const weakTopics = Array.from(
    new Set(
      questions
        .filter((question) => answers[question.id] !== question.answerIndex)
        .map((question) => question.topic)
        .filter(Boolean),
    ),
  );

  const { data, error } = await supabase
    .from("quiz_attempts")
    .insert({
      user_id: user.id,
      material_id: material.id,
      mode,
      questions: questions as unknown as Json,
      answers: answers as unknown as Json,
      score,
      total_questions: questions.length,
      weak_topics: weakTopics,
    })
    .select("id")
    .single();

  if (error || !data) {
    return NextResponse.json({ error: error?.message ?? "Could not save attempt." }, { status: 500 });
  }

  await syncProgression(user.id).catch(() => null);

  return NextResponse.json({ attemptId: data.id, score, totalQuestions: questions.length, weakTopics });
}

function sanitizeAnswers(answers: Record<string, number>) {
  return Object.fromEntries(
    Object.entries(answers)
      .filter(([questionId, answerIndex]) => typeof questionId === "string" && Number.isInteger(answerIndex))
      .map(([questionId, answerIndex]) => [questionId, Math.max(0, Math.min(10, answerIndex))]),
  );
}
