import { createHash } from "crypto";
import { NextResponse } from "next/server";
import { estimateRealtimeReservedCostCents } from "@/lib/billing/plans";
import { createClient } from "@/lib/supabase/server";
import { getOpenAiApiKey } from "@/lib/env";
import { aiRouteErrorResponse } from "@/services/ai-errors";
import { assertAiBudgetAvailable, trackAiUsage } from "@/services/ai-usage";
import { checkRateLimit } from "@/services/rate-limit";
import { getMaterialStudyContext } from "@/services/study-generation";
import { buildRealtimeInstructions } from "@/services/realtime";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const DEFAULT_RESERVED_REALTIME_MINUTES = 3;
const MAX_RESERVED_REALTIME_MINUTES = 10;

function buildSafetyIdentifier(userId: string) {
  return createHash("sha256").update(userId).digest("hex");
}

export async function POST(request: Request) {
  const supabase = await createClient();
  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError || !user) {
    return NextResponse.json({ error: "You must be signed in to start live voice." }, { status: 401 });
  }

  const rateLimit = checkRateLimit("realtime-session", user.id, { limit: 6, windowMs: 60_000 });

  if (!rateLimit.ok) {
    return NextResponse.json(
      { error: "Troppe aperture voce ravvicinate. Riprova tra poco." },
      { status: 429, headers: { "Retry-After": String(rateLimit.retryAfterSeconds) } },
    );
  }

  const body = (await request.json().catch(() => null)) as { materialId?: string; reservedMinutes?: number } | null;
  const reservedMinutes = Math.max(
    1,
    Math.min(MAX_RESERVED_REALTIME_MINUTES, Math.round(body?.reservedMinutes ?? DEFAULT_RESERVED_REALTIME_MINUTES)),
  );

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
    return NextResponse.json({ error: "Material must be ready before live voice." }, { status: 409 });
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("avatar_style")
    .eq("user_id", user.id)
    .maybeSingle();

  try {
    const context = await getMaterialStudyContext(material.id);
    const estimatedCostCents = estimateRealtimeReservedCostCents(reservedMinutes);
    await assertAiBudgetAvailable(user.id, "realtime_session", estimatedCostCents, reservedMinutes);
    const response = await fetch("https://api.openai.com/v1/realtime/client_secrets", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${getOpenAiApiKey()}`,
        "Content-Type": "application/json",
        "OpenAI-Safety-Identifier": buildSafetyIdentifier(user.id),
      },
      body: JSON.stringify({
        session: {
          type: "realtime",
          model: "gpt-realtime-2",
          instructions: buildRealtimeInstructions({
            personaKey: profile?.avatar_style ?? null,
            materialTitle: material.title,
            context,
          }),
          audio: {
            output: {
              voice: "marin",
            },
          },
        },
      }),
    });

    const payload = (await response.json().catch(() => null)) as Record<string, unknown> | null;

    if (!response.ok) {
      const message =
        payload && typeof payload.error === "object" && payload.error && "message" in payload.error
          ? String(payload.error.message)
          : "Could not create realtime session.";
      return NextResponse.json({ error: message }, { status: response.status });
    }

    await trackAiUsage({
      userId: user.id,
      operation: "realtime_session",
      estimatedCostCents,
      units: reservedMinutes,
      metadata: {
        materialId: material.id,
        reservedMinutes,
      },
    });

    return NextResponse.json(payload);
  } catch (error) {
    return aiRouteErrorResponse(error, "Could not create realtime session.");
  }
}
