"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { processMaterial } from "@/services/material-processing";

export async function deleteMaterial(formData: FormData) {
  const materialId = String(formData.get("materialId") ?? "");
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user || !materialId) {
    redirect("/login");
  }

  const { data: material } = await supabase
    .from("materials")
    .select("id,storage_path,type")
    .eq("id", materialId)
    .eq("user_id", user.id)
    .single();

  if (!material) {
    revalidatePath("/dashboard/materials");
    return;
  }

  if (material.storage_path && material.type !== "youtube") {
    await supabase.storage.from("materials").remove([material.storage_path]);
  }

  await supabase.from("chunks").delete().eq("material_id", material.id);
  await supabase.from("materials").delete().eq("id", material.id).eq("user_id", user.id);
  revalidatePath("/dashboard/materials");
}

export async function retryMaterial(formData: FormData) {
  const materialId = String(formData.get("materialId") ?? "");
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user || !materialId) {
    redirect("/login");
  }

  const { data: material } = await supabase
    .from("materials")
    .select("id")
    .eq("id", materialId)
    .eq("user_id", user.id)
    .single();

  if (material) {
    await processMaterial(material.id, user.id);
  }

  revalidatePath("/dashboard/materials");
  revalidatePath(`/dashboard/materials/${materialId}`);
}
