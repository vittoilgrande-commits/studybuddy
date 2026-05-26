import { NextResponse } from "next/server";
import { estimateStudyGenerationCostCents } from "@/lib/billing/plans";
import { createClient } from "@/lib/supabase/server";
import { aiRouteErrorResponse } from "@/services/ai-errors";
import { assertAiBudgetAvailable, trackAiUsage } from "@/services/ai-usage";
import { checkRateLimit } from "@/services/rate-limit";
import { generateFlashcards, getMaterialStudyContext } from "@/services/study-generation";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const supabase = await createClient();
  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError || !user) {
    return NextResponse.json({ error: "You must be signed in to generate flashcards." }, { status: 401 });
  }

  const rateLimit = checkRateLimit("flashcards-generate", user.id, { limit: 8, windowMs: 60_000 });

  if (!rateLimit.ok) {
    return NextResponse.json(
      { error: "Stai generando flashcard troppo velocemente. Riprova tra poco." },
      { status: 429, headers: { "Retry-After": String(rateLimit.retryAfterSeconds) } },
    );
  }

  const body = (await request.json().catch(() => null)) as { materialId?: string } | null;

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
    return NextResponse.json({ error: "Material must be ready before flashcards." }, { status: 409 });
  }

  try {
    const context = await getMaterialStudyContext(material.id);
    const estimatedCostCents = estimateStudyGenerationCostCents(context.length + material.title.length, 4600);
    await assertAiBudgetAvailable(user.id, "flashcard_generation", estimatedCostCents, 1);
    const flashcards = await generateFlashcards(material.title, context);
    const { data, error } = await supabase
      .from("flashcards")
      .insert(
        flashcards.map((card) => ({
          user_id: user.id,
          material_id: material.id,
          front: card.front,
          back: card.back,
          topic: card.topic,
        })),
      )
      .select("id,front,back,topic,mastery");

    if (error) {
      throw new Error(error.message);
    }

    await trackAiUsage({
      userId: user.id,
      operation: "flashcard_generation",
      estimatedCostCents,
      metadata: {
        materialId: material.id,
        flashcards: data?.length ?? flashcards.length,
      },
    });

    return NextResponse.json({ flashcards: data ?? [] });
  } catch (error) {
    return aiRouteErrorResponse(error, "Flashcard generation failed.");
  }
}
