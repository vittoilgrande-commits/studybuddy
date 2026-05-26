import { redirect } from "next/navigation";
import { FocusRoom } from "@/components/focus/focus-room";
import { createClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export default async function FocusPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("avatar_style,avatar_outfit,avatar_accessory,avatar_room,avatar_palette")
    .eq("user_id", user.id)
    .maybeSingle();

  return (
    <FocusRoom
      avatarStyle={profile?.avatar_style}
      avatarOutfit={profile?.avatar_outfit}
      avatarAccessory={profile?.avatar_accessory}
      avatarRoom={profile?.avatar_room}
      avatarPalette={profile?.avatar_palette}
    />
  );
}
