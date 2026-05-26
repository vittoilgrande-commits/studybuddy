import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { processMaterial } from "@/services/material-processing";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const supabase = await createClient();
  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError || !user) {
    return NextResponse.json({ error: "You must be signed in to process materials." }, { status: 401 });
  }

  const body = (await request.json().catch(() => null)) as { materialId?: string } | null;
  const materialId = body?.materialId;

  if (!materialId) {
    return NextResponse.json({ error: "Missing materialId." }, { status: 400 });
  }

  const { data: material, error: materialError } = await supabase
    .from("materials")
    .select("id")
    .eq("id", materialId)
    .eq("user_id", user.id)
    .single();

  if (materialError || !material) {
    return NextResponse.json({ error: "Material not found." }, { status: 404 });
  }

  const result = await processMaterial(material.id, user.id);

  return NextResponse.json(result);
}
