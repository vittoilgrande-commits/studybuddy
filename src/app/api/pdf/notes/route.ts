import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const supabase = await createClient();
  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError || !user) {
    return NextResponse.json({ error: "Devi accedere per salvare note." }, { status: 401 });
  }

  const body = (await request.json().catch(() => null)) as {
    materialId?: string;
    content?: string;
    pageNumber?: number | null;
  } | null;
  const content = body?.content?.trim();

  if (!body?.materialId || !content) {
    return NextResponse.json({ error: "Nota vuota o materiale mancante." }, { status: 400 });
  }

  const { data: material } = await supabase
    .from("materials")
    .select("id")
    .eq("id", body.materialId)
    .eq("user_id", user.id)
    .maybeSingle();

  if (!material) {
    return NextResponse.json({ error: "Materiale non trovato." }, { status: 404 });
  }

  const { data, error } = await supabase
    .from("notes")
    .insert({
      user_id: user.id,
      material_id: material.id,
      content,
      page_number: normalizePage(body.pageNumber),
    })
    .select("id,content,page_number,created_at")
    .single();

  if (error || !data) {
    return NextResponse.json({ error: error?.message ?? "Non riesco a salvare la nota." }, { status: 500 });
  }

  return NextResponse.json({ note: data });
}

function normalizePage(value: number | null | undefined) {
  if (!Number.isInteger(value)) {
    return null;
  }

  return Math.max(1, value as number);
}
