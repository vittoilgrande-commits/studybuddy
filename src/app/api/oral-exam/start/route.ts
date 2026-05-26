import { NextResponse } from "next/server";
import { estimateStudyGenerationCostCents } from "@/lib/billing/plans";
import { createClient } from "@/lib/supabase/server";
import { aiRouteErrorResponse } from "@/services/ai-errors";
import { assertAiBudgetAvailable, trackAiUsage } from "@/services/ai-usage";
import { getMaterialStudyContext } from "@/services/study-generation";
import { startOralExam } from "@/services/oral-exam";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const supabase = await createClient();
  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError || !user) {
    return NextResponse.json({ error: "You must be signed in to start an oral exam." }, { status: 401 });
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
    return NextResponse.json({ error: "Material must be ready before oral exam." }, { status: 409 });
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("avatar_style")
    .eq("user_id", user.id)
    .maybeSingle();

  try {
    const context = await getMaterialStudyContext(material.id);
    const estimatedCostCents = estimateStudyGenerationCostCents(context.length + material.title.length, 1200);
    await assertAiBudgetAvailable(user.id, "oral_exam_turn", estimatedCostCents, 1);
    const question = await startOralExam(material.title, context, profile?.avatar_style ?? null);
    await trackAiUsage({
      userId: user.id,
      operation: "oral_exam_turn",
      estimatedCostCents,
      metadata: {
        materialId: material.id,
        phase: "start",
      },
    });
    return NextResponse.json(question);
  } catch (error) {
    return aiRouteErrorResponse(error, "Could not start oral exam.");
  }
}
