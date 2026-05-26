import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { syncProgression } from "@/services/progression";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const supabase = await createClient();
  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError || !user) {
    return NextResponse.json({ error: "You must be signed in to review flashcards." }, { status: 401 });
  }

  const body = (await request.json().catch(() => null)) as { flashcardId?: string; knew?: boolean } | null;

  if (!body?.flashcardId) {
    return NextResponse.json({ error: "Missing flashcardId." }, { status: 400 });
  }

  const { data: card } = await supabase
    .from("flashcards")
    .select("id,mastery")
    .eq("id", body.flashcardId)
    .eq("user_id", user.id)
    .single();

  if (!card) {
    return NextResponse.json({ error: "Flashcard not found." }, { status: 404 });
  }

  const mastery = Math.max(0, Math.min(5, card.mastery + (body.knew ? 1 : -1)));
  const { error } = await supabase.from("flashcards").update({ mastery }).eq("id", card.id);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  await syncProgression(user.id).catch(() => null);

  return NextResponse.json({ mastery });
}
