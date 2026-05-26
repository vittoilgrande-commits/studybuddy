import { NextResponse } from "next/server";
import { estimateStudyGenerationCostCents } from "@/lib/billing/plans";
import { createClient } from "@/lib/supabase/server";
import { aiRouteErrorResponse } from "@/services/ai-errors";
import { assertAiBudgetAvailable, trackAiUsage } from "@/services/ai-usage";
import { evaluateOralAnswer } from "@/services/oral-exam";
import { syncProgression } from "@/services/progression";
import { getMaterialStudyContext } from "@/services/study-generation";
import type { Json } from "@/types/database";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

interface OralAnswerBody {
  materialId?: string;
  question?: string;
  answer?: string;
  previousTurns?: Json[];
}

interface StoredOralTurn {
  question: string;
  answer?: string;
  feedback?: string;
  score: number;
  topic: string;
  passed: boolean;
  nextQuestion?: string;
}

export async function POST(request: Request) {
  const supabase = await createClient();
  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError || !user) {
    return NextResponse.json({ error: "You must be signed in to answer an oral exam." }, { status: 401 });
  }

  const body = (await request.json().catch(() => null)) as OralAnswerBody | null;

  if (!body?.materialId || !body.question || !body.answer) {
    return NextResponse.json({ error: "Missing oral exam answer payload." }, { status: 400 });
  }

  const { data: material } = await supabase
    .from("materials")
    .select("id,title,status")
    .eq("id", body.materialId)
    .eq("user_id", user.id)
    .single();

  if (!material) {
    return NextResponse.json({ error: "Material not found." }, { status: 404 });
  }

  if (material.status !== "ready") {
    return NextResponse.json({ error: "This material is not ready for an oral exam yet." }, { status: 409 });
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("avatar_style")
    .eq("user_id", user.id)
    .maybeSingle();

  try {
    const context = await getMaterialStudyContext(material.id);
    const estimatedCostCents = estimateStudyGenerationCostCents(
      context.length + material.title.length + body.question.length + body.answer.length,
      2600,
    );
    await assertAiBudgetAvailable(user.id, "oral_exam_turn", estimatedCostCents, 1);
    const turn = await evaluateOralAnswer({
      materialTitle: material.title,
      context,
      personaKey: profile?.avatar_style ?? null,
      question: body.question,
      answer: body.answer,
    });
    const storedPreviousTurns = (body.previousTurns ?? [])
      .map(parseStoredOralTurn)
      .filter((item): item is StoredOralTurn => Boolean(item));
    const turns: StoredOralTurn[] = [...storedPreviousTurns, { ...turn, answer: body.answer }];
    const averageScore = Math.round(
      turns.reduce((sum, item) => sum + item.score, 0) / turns.length,
    );
    const weakTopics = turns
      .filter((item) => !item.passed)
      .map((item) => item.topic)
      .filter(Boolean);

    const { error: insertError } = await supabase.from("oral_exam_attempts").insert({
      user_id: user.id,
      material_id: material.id,
      turns: turns as unknown as Json,
      score: averageScore,
      passed: averageScore >= 70,
      weak_topics: Array.from(new Set(weakTopics)),
    });

    if (insertError) {
      return NextResponse.json({ error: insertError.message }, { status: 500 });
    }

    await Promise.all([
      syncProgression(user.id).catch(() => null),
      trackAiUsage({
        userId: user.id,
        operation: "oral_exam_turn",
        estimatedCostCents,
        metadata: {
          materialId: material.id,
          phase: "answer",
          score: turn.score,
        },
      }),
    ]);

    return NextResponse.json({
      ...turn,
      turns,
      averageScore,
      passedExam: averageScore >= 70,
    });
  } catch (error) {
    return aiRouteErrorResponse(error, "Could not evaluate oral answer.");
  }
}

function parseStoredOralTurn(value: Json): StoredOralTurn | null {
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    return null;
  }

  const record = value as Record<string, unknown>;
  if (
    typeof record.question !== "string" ||
    typeof record.score !== "number" ||
    typeof record.topic !== "string" ||
    typeof record.passed !== "boolean"
  ) {
    return null;
  }

  return {
    question: record.question,
    answer: typeof record.answer === "string" ? record.answer : undefined,
    feedback: typeof record.feedback === "string" ? record.feedback : undefined,
    score: record.score,
    topic: record.topic,
    passed: record.passed,
    nextQuestion: typeof record.nextQuestion === "string" ? record.nextQuestion : undefined,
  };
}
