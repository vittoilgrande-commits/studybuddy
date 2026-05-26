"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { canUseCosmetic, findCosmetic, type CosmeticCategory } from "@/lib/avatar-shop";
import { createClient } from "@/lib/supabase/server";
import { personas } from "@/lib/personas";
import { getUserBillingStatus } from "@/services/ai-usage";
import { syncProgression } from "@/services/progression";

const allowedVoices = new Set([
  "alloy",
  "ash",
  "ballad",
  "coral",
  "echo",
  "fable",
  "onyx",
  "nova",
  "sage",
  "shimmer",
  "verse",
]);

export async function updateVoiceSettings(formData: FormData) {
  const voice = String(formData.get("avatar_voice") ?? "nova");
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  if (!allowedVoices.has(voice)) {
    return;
  }

  await supabase.from("profiles").update({ avatar_voice: voice }).eq("user_id", user.id);
  revalidatePath("/dashboard/settings");
}

export async function updateAvatarSettings(formData: FormData) {
  const returnTo = String(formData.get("return_to") ?? "/dashboard/settings");
  const avatarName = String(formData.get("avatar_name") ?? "").trim();
  const personaKey = String(formData.get("avatar_style") ?? "senpai-calm");
  const studyGoal = String(formData.get("study_goal") ?? "").trim();
  const difficultyLevel = String(formData.get("difficulty_level") ?? "adaptive");
  const avatarOutfit = String(formData.get("avatar_outfit") ?? "cream-hoodie");
  const avatarAccessory = String(formData.get("avatar_accessory") ?? "none");
  const avatarRoom = String(formData.get("avatar_room") ?? "warm-studio");
  const avatarPalette = String(formData.get("avatar_palette") ?? "cream");
  const persona = personas.find((item) => item.key === personaKey) ?? personas[1];
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const [{ data: currentProfile }, billingStatus, progression] = await Promise.all([
    supabase
      .from("profiles")
      .select("avatar_outfit,avatar_accessory,avatar_room,avatar_palette")
      .eq("user_id", user.id)
      .maybeSingle(),
    getUserBillingStatus(user.id),
    syncProgression(user.id).catch(() => ({ xp: 0 })),
  ]);
  const xp = "xp" in progression && typeof progression.xp === "number" ? progression.xp : 0;
  const safeOutfit = resolveCosmeticSelection("outfit", avatarOutfit, currentProfile?.avatar_outfit ?? "cream-hoodie", billingStatus.planId, xp);
  const safeAccessory = resolveCosmeticSelection("accessory", avatarAccessory, currentProfile?.avatar_accessory ?? "none", billingStatus.planId, xp);
  const safeRoom = resolveCosmeticSelection("room", avatarRoom, currentProfile?.avatar_room ?? "warm-studio", billingStatus.planId, xp);
  const safePalette = resolveCosmeticSelection("palette", avatarPalette, currentProfile?.avatar_palette ?? "cream", billingStatus.planId, xp);

  await supabase
    .from("profiles")
    .upsert({
      user_id: user.id,
      avatar_name: avatarName || persona.name,
      avatar_personality: persona.key,
      avatar_style: persona.key,
      avatar_voice: persona.voice,
      avatar_outfit: safeOutfit,
      avatar_accessory: safeAccessory,
      avatar_room: safeRoom,
      avatar_palette: safePalette,
      study_goal: studyGoal || null,
      difficulty_level: difficultyLevel,
      onboarding_completed: true,
    }, { onConflict: "user_id" });

  revalidatePath("/dashboard/settings");
  revalidatePath("/dashboard/avatar");
  revalidatePath("/dashboard");

  redirect(returnTo.startsWith("/dashboard") ? returnTo : "/dashboard/settings");
}

function resolveCosmeticSelection(
  category: CosmeticCategory,
  requestedId: string,
  currentId: string,
  planId: Parameters<typeof canUseCosmetic>[1],
  xp: number,
) {
  const requested = findCosmetic(category, requestedId);

  if (!requested) {
    return currentId;
  }

  if (canUseCosmetic(requested, planId, xp) || currentId === requested.id) {
    return requested.id;
  }

  return currentId;
}
