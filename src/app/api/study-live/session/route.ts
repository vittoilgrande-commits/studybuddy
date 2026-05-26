import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { isLegacyStudySessionTypeError } from "@/services/session-compat";

export const dynamic = "force-dynamic";

type LiveSessionAction = "start" | "note" | "end";

export async function POST(request: Request) {
  const supabase = await createClient();
  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError || !user) {
    return NextResponse.json({ error: "Devi accedere per salvare la sessione." }, { status: 401 });
  }

  const body = (await request.json().catch(() => null)) as {
    action?: LiveSessionAction;
    sessionId?: string;
    content?: string;
  } | null;

  if (body?.action === "start") {
    let { data, error } = await supabase
      .from("sessions")
      .insert({
        user_id: user.id,
        material_id: null,
        type: "live",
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
        })
        .select("id")
        .single();

      data = fallback.data;
      error = fallback.error;
    }

    if (error || !data) {
      return NextResponse.json({ error: error?.message ?? "Non riesco ad avviare la sessione." }, { status: 500 });
    }

    return NextResponse.json({ sessionId: data.id });
  }

  if (!body?.sessionId) {
    return NextResponse.json({ error: "Sessione mancante." }, { status: 400 });
  }

  const { data: session } = await supabase
    .from("sessions")
    .select("id")
    .eq("id", body.sessionId)
    .eq("user_id", user.id)
    .is("material_id", null)
    .maybeSingle();

  if (!session) {
    return NextResponse.json({ error: "Sessione non trovata." }, { status: 404 });
  }

  if (body.action === "note") {
    const content = body.content?.trim();

    if (!content) {
      return NextResponse.json({ error: "Nota vuota." }, { status: 400 });
    }

    const { data, error } = await supabase
      .from("messages")
      .insert({
        session_id: session.id,
        role: "user",
        content: `[nota live] ${content}`,
      })
      .select("id,content,created_at")
      .single();

    if (error || !data) {
      return NextResponse.json({ error: error?.message ?? "Non riesco a salvare la nota." }, { status: 500 });
    }

    return NextResponse.json({ note: data });
  }

  if (body.action === "end") {
    const { error } = await supabase
      .from("sessions")
      .update({
        ended_at: new Date().toISOString(),
      })
      .eq("id", session.id)
      .eq("user_id", user.id);

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ ended: true });
  }

  return NextResponse.json({ error: "Azione non valida." }, { status: 400 });
}
