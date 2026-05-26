import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { isLegacyStudySessionTypeError } from "@/services/session-compat";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const supabase = await createClient();
  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError || !user) {
    return NextResponse.json({ error: "You must be signed in to save focus sessions." }, { status: 401 });
  }

  const body = (await request.json().catch(() => null)) as { durationSeconds?: number; startedAt?: string } | null;
  const durationSeconds = Math.max(60, Math.min(4 * 60 * 60, Math.round(body?.durationSeconds ?? 25 * 60)));
  const endedAt = new Date();
  const parsedStartedAt = body?.startedAt ? new Date(body.startedAt) : null;
  const startedAt =
    parsedStartedAt && Number.isFinite(parsedStartedAt.getTime())
      ? parsedStartedAt
      : new Date(endedAt.getTime() - durationSeconds * 1000);

  let { data, error } = await supabase
    .from("sessions")
    .insert({
      user_id: user.id,
      material_id: null,
      type: "focus",
      started_at: startedAt.toISOString(),
      ended_at: endedAt.toISOString(),
      score: null,
    })
    .select("id")
    .single();

  if (isLegacyStudySessionTypeError(error)) {
    const fallback = await supabase
      .from("sessions")
      .insert({
        user_id: user.id,
        material_id: null,
        type: "chat",
        started_at: startedAt.toISOString(),
        ended_at: endedAt.toISOString(),
        score: null,
      })
      .select("id")
      .single();

    data = fallback.data;
    error = fallback.error;
  }

  if (error || !data) {
    return NextResponse.json({ error: error?.message ?? "Could not save focus session." }, { status: 500 });
  }

  return NextResponse.json({ sessionId: data.id });
}
