import { notFound } from "next/navigation";
import { OralExamPanel } from "@/components/oral-exam/oral-exam-panel";
import { createClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export default async function OralExamPage({ params }: { params: Promise<{ materialId: string }> }) {
  const resolvedParams = await params;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  const { data: material } = await supabase
    .from("materials")
    .select("id,title")
    .eq("id", resolvedParams.materialId)
    .eq("user_id", user?.id ?? "")
    .single();
  const { data: profile } = await supabase
    .from("profiles")
    .select("avatar_style,avatar_outfit,avatar_accessory,avatar_room,avatar_palette")
    .eq("user_id", user?.id ?? "")
    .maybeSingle();

  if (!material) {
    notFound();
  }

  return (
    <section className="relative min-h-[calc(100vh-7rem)] overflow-hidden rounded-[1.55rem] bg-[#f6f1eb] p-6 shadow-[0_28px_80px_rgba(77,61,47,0.12)]">
      <OralExamPanel
        materialId={material.id}
        materialTitle={material.title}
        avatarStyle={profile?.avatar_style ?? "senpai-calm"}
        avatarOutfit={profile?.avatar_outfit}
        avatarAccessory={profile?.avatar_accessory}
        avatarRoom={profile?.avatar_room}
        avatarPalette={profile?.avatar_palette}
      />
    </section>
  );
}
