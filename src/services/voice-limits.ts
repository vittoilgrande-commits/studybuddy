import "server-only";
import { createAdminClient } from "@/lib/supabase/admin";

export const DAILY_STT_SECONDS_LIMIT = 600;
export const DAILY_TTS_CHARACTERS_LIMIT = 12000;

export async function assertVoiceUsageAvailable(
  userId: string,
  usage: { sttSeconds?: number; ttsCharacters?: number },
) {
  const supabase = createAdminClient();
  const today = new Date().toISOString().slice(0, 10);
  const sttSeconds = usage.sttSeconds ?? 0;
  const ttsCharacters = usage.ttsCharacters ?? 0;

  const { data: current } = await supabase
    .from("voice_usage")
    .select("stt_seconds,tts_characters")
    .eq("user_id", userId)
    .eq("usage_date", today)
    .maybeSingle();

  const nextSttSeconds = (current?.stt_seconds ?? 0) + sttSeconds;
  const nextTtsCharacters = (current?.tts_characters ?? 0) + ttsCharacters;

  if (nextSttSeconds > DAILY_STT_SECONDS_LIMIT) {
    throw new Error("Daily voice transcription limit reached.");
  }

  if (nextTtsCharacters > DAILY_TTS_CHARACTERS_LIMIT) {
    throw new Error("Daily text-to-speech limit reached.");
  }
}

export async function trackVoiceUsage(
  userId: string,
  usage: { sttSeconds?: number; ttsCharacters?: number },
) {
  const supabase = createAdminClient();
  const today = new Date().toISOString().slice(0, 10);
  const sttSeconds = usage.sttSeconds ?? 0;
  const ttsCharacters = usage.ttsCharacters ?? 0;
  const { data: current } = await supabase
    .from("voice_usage")
    .select("stt_seconds,tts_characters")
    .eq("user_id", userId)
    .eq("usage_date", today)
    .maybeSingle();

  const { error } = await supabase.from("voice_usage").upsert(
    {
      user_id: userId,
      usage_date: today,
      stt_seconds: (current?.stt_seconds ?? 0) + sttSeconds,
      tts_characters: (current?.tts_characters ?? 0) + ttsCharacters,
    },
    {
      onConflict: "user_id,usage_date",
    },
  );

  if (error) {
    throw new Error(error.message);
  }
}
