import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

const allowedColors = new Set(["#f8d96a", "#c9b8ff", "#8ee7c0", "#ffa8a8"]);

export async function POST(request: Request) {
  const supabase = await createClient();
  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError || !user) {
    return NextResponse.json({ error: "Devi accedere per salvare highlight." }, { status: 401 });
  }

  const body = (await request.json().catch(() => null)) as {
    materialId?: string;
    excerpt?: string;
    note?: string;
    pageNumber?: number | null;
    color?: string;
  } | null;
  const excerpt = body?.excerpt?.trim();

  if (!body?.materialId || !excerpt) {
    return NextResponse.json({ error: "Highlight vuoto o materiale mancante." }, { status: 400 });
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
    .from("highlights")
    .insert({
      user_id: user.id,
      material_id: material.id,
      excerpt,
      note: body.note?.trim() || null,
      page_number: normalizePage(body.pageNumber),
      color: allowedColors.has(body.color ?? "") ? (body.color as string) : "#f8d96a",
    })
    .select("id,excerpt,note,page_number,color,created_at")
    .single();

  if (error || !data) {
    return NextResponse.json({ error: error?.message ?? "Non riesco a salvare l'highlight." }, { status: 500 });
  }

  return NextResponse.json({ highlight: data });
}

function normalizePage(value: number | null | undefined) {
  if (!Number.isInteger(value)) {
    return null;
  }

  return Math.max(1, value as number);
}
