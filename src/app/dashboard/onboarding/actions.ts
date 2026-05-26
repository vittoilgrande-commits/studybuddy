"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { personas } from "@/lib/personas";

const personaKeys = new Set<string>(personas.map((persona) => persona.key));

function getString(formData: FormData, key: string) {
  const value = formData.get(key);
  return typeof value === "string" ? value.trim() : "";
}

export async function completeOnboarding(formData: FormData) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const personaKey = getString(formData, "persona");
  const selectedPersona = personas.find((persona) => persona.key === personaKey) ?? personas[1];
  const avatarName = getString(formData, "avatar_name") || selectedPersona.name;
  const studyGoal = getString(formData, "study_goal") || "Prepare with voice-first active recall";
  const difficulty = getString(formData, "difficulty_level") || "adaptive";

  if (!personaKeys.has(selectedPersona.key)) {
    redirect("/dashboard/onboarding?message=Invalid persona.");
  }

  await supabase
    .from("profiles")
    .upsert({
      user_id: user.id,
      avatar_name: avatarName,
      avatar_personality: selectedPersona.key,
      avatar_style: selectedPersona.key,
      avatar_voice: selectedPersona.voice,
      study_goal: studyGoal,
      difficulty_level: difficulty,
      onboarding_completed: true,
    }, { onConflict: "user_id" });

  redirect("/dashboard");
}
