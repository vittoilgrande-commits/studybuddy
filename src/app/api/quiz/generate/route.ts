import { NextResponse } from "next/server";
import { estimateStudyGenerationCostCents } from "@/lib/billing/plans";
import { createClient } from "@/lib/supabase/server";
import { aiRouteErrorResponse } from "@/services/ai-errors";
import { assertAiBudgetAvailable, trackAiUsage } from "@/services/ai-usage";
import { createQuizToken } from "@/services/quiz-token";
import { checkRateLimit } from "@/services/rate-limit";
import { generateQuizQuestions, getMaterialStudyContext } from "@/services/study-generation";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const supabase = await createClient();
  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError || !user) {
    return NextResponse.json({ error: "You must be signed in to generate a quiz." }, { status: 401 });
  }

  const rateLimit = checkRateLimit("quiz-generate", user.id, { limit: 8, windowMs: 60_000 });

  if (!rateLimit.ok) {
    return NextResponse.json(
      { error: "Stai generando quiz troppo velocemente. Riprova tra poco." },
      { status: 429, headers: { "Retry-After": String(rateLimit.retryAfterSeconds) } },
    );
  }

  const body = (await request.json().catch(() => null)) as { materialId?: string; mode?: "practice" | "exam" } | null;
  const mode = body?.mode === "exam" ? "exam" : "practice";

  if (!body?.materialId) {
    return NextResponse.json({ error: "Missing materialId." }, { status: 400 });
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
    return NextResponse.json({ error: "Material must be ready before quiz generation." }, { status: 409 });
  }

  try {
    const context = await getMaterialStudyContext(material.id);
    const estimatedCostCents = estimateStudyGenerationCostCents(context.length + material.title.length, 5000);
    await assertAiBudgetAvailable(user.id, "quiz_generation", estimatedCostCents, 1);
    const questions = await generateQuizQuestions(material.title, context, mode);
    const quizToken = createQuizToken({
      userId: user.id,
      materialId: material.id,
      mode,
      questions,
    });
    await trackAiUsage({
      userId: user.id,
      operation: "quiz_generation",
      estimatedCostCents,
      metadata: {
        materialId: material.id,
        mode,
        questions: questions.length,
      },
    });
    return NextResponse.json({ questions, quizToken });
  } catch (error) {
    return aiRouteErrorResponse(error, "Quiz generation failed.");
  }
}
