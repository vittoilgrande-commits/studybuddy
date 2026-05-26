import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { syncProgression } from "@/services/progression";

export const dynamic = "force-dynamic";

export async function POST() {
  const supabase = await createClient();
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user) {
    return NextResponse.json({ error: "You must be signed in to sync progression." }, { status: 401 });
  }

  try {
    const progression = await syncProgression(user.id);
    return NextResponse.json({ progression });
  } catch (syncError) {
    const message = syncError instanceof Error ? syncError.message : "Could not sync progression.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
