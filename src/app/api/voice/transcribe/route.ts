import { NextResponse } from "next/server";
import { estimateTranscriptionCostCents } from "@/lib/billing/plans";
import { createClient } from "@/lib/supabase/server";
import { aiRouteErrorResponse } from "@/services/ai-errors";
import { assertAiBudgetAvailable, trackAiUsage } from "@/services/ai-usage";
import { getOpenAIClient } from "@/services/openai";
import { checkRateLimit } from "@/services/rate-limit";
import { assertVoiceUsageAvailable, trackVoiceUsage } from "@/services/voice-limits";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const MAX_AUDIO_BYTES = 10 * 1024 * 1024;

export async function POST(request: Request) {
  const supabase = await createClient();
  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError || !user) {
    return NextResponse.json({ error: "You must be signed in to transcribe audio." }, { status: 401 });
  }

  const rateLimit = checkRateLimit("voice-transcribe", user.id, { limit: 20, windowMs: 60_000 });

  if (!rateLimit.ok) {
    return NextResponse.json(
      { error: "Troppe trascrizioni ravvicinate. Riprova tra poco." },
      { status: 429, headers: { "Retry-After": String(rateLimit.retryAfterSeconds) } },
    );
  }

  const formData = await request.formData();
  const audio = formData.get("audio");
  const durationSeconds = Math.ceil(Number(formData.get("durationSeconds") ?? 0));

  if (!(audio instanceof File)) {
    return NextResponse.json({ error: "Missing audio recording." }, { status: 400 });
  }

  if (audio.size > MAX_AUDIO_BYTES) {
    return NextResponse.json({ error: "Audio recordings must be under 10MB." }, { status: 400 });
  }

  try {
    const sttSeconds = Math.max(1, durationSeconds);
    const estimatedCostCents = estimateTranscriptionCostCents(sttSeconds);
    await assertAiBudgetAvailable(user.id, "voice_stt", estimatedCostCents, sttSeconds);
    await assertVoiceUsageAvailable(user.id, {
      sttSeconds,
    });
    const transcription = await getOpenAIClient().audio.transcriptions.create({
      file: audio,
      model: "gpt-4o-mini-transcribe",
    });
    await trackVoiceUsage(user.id, {
      sttSeconds: Math.max(1, durationSeconds),
    });
    await trackAiUsage({
      userId: user.id,
      operation: "voice_stt",
      estimatedCostCents,
      units: sttSeconds,
      metadata: {
        bytes: audio.size,
      },
    });

    return NextResponse.json({ text: transcription.text });
  } catch (error) {
    return aiRouteErrorResponse(error, "Transcription failed.");
  }
}
