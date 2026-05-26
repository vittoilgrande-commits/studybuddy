import { NextResponse } from "next/server";
import { estimateTtsCostCents } from "@/lib/billing/plans";
import { createClient } from "@/lib/supabase/server";
import { aiRouteErrorResponse } from "@/services/ai-errors";
import { assertAiBudgetAvailable, trackAiUsage } from "@/services/ai-usage";
import { getOpenAIClient } from "@/services/openai";
import { checkRateLimit } from "@/services/rate-limit";
import { assertVoiceUsageAvailable, trackVoiceUsage } from "@/services/voice-limits";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const allowedVoices = new Set([
  "alloy",
  "ash",
  "ballad",
  "coral",
  "echo",
  "fable",
  "onyx",
  "nova",
  "sage",
  "shimmer",
  "verse",
]);

export async function POST(request: Request) {
  const supabase = await createClient();
  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError || !user) {
    return NextResponse.json({ error: "You must be signed in to generate speech." }, { status: 401 });
  }

  const rateLimit = checkRateLimit("voice-speak", user.id, { limit: 30, windowMs: 60_000 });

  if (!rateLimit.ok) {
    return NextResponse.json(
      { error: "Troppe richieste vocali ravvicinate. Riprova tra poco." },
      { status: 429, headers: { "Retry-After": String(rateLimit.retryAfterSeconds) } },
    );
  }

  const body = (await request.json().catch(() => null)) as { text?: string; voice?: string } | null;
  const text = body?.text?.trim().slice(0, 4096);

  if (!text) {
    return NextResponse.json({ error: "Missing text for speech." }, { status: 400 });
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("avatar_voice")
    .eq("user_id", user.id)
    .single();
  const requestedVoice = body?.voice ?? profile?.avatar_voice ?? "nova";
  const voice = allowedVoices.has(requestedVoice) ? requestedVoice : "nova";

  try {
    const estimatedCostCents = estimateTtsCostCents(text.length);
    await assertAiBudgetAvailable(user.id, "voice_tts", estimatedCostCents, text.length);
    await assertVoiceUsageAvailable(user.id, {
      ttsCharacters: text.length,
    });
    const speech = await getOpenAIClient().audio.speech.create({
      model: "gpt-4o-mini-tts",
      voice,
      input: text,
      response_format: "mp3",
    });
    const buffer = Buffer.from(await speech.arrayBuffer());
    await trackVoiceUsage(user.id, {
      ttsCharacters: text.length,
    });
    await trackAiUsage({
      userId: user.id,
      operation: "voice_tts",
      estimatedCostCents,
      units: text.length,
      metadata: {
        voice,
      },
    });

    return new Response(buffer, {
      headers: {
        "content-type": "audio/mpeg",
        "cache-control": "no-store",
      },
    });
  } catch (error) {
    return aiRouteErrorResponse(error, "Speech generation failed.");
  }
}
