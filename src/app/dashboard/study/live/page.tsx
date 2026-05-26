import { LiveStudySession } from "@/components/study-live/live-study-session";
import { createClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export default async function LiveStudyPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  const { data: profile } = await supabase
    .from("profiles")
    .select("avatar_style,avatar_name,avatar_outfit,avatar_accessory,avatar_room,avatar_palette")
    .eq("user_id", user?.id ?? "")
    .maybeSingle();

  return (
    <LiveStudySession
      avatarStyle={profile?.avatar_style ?? "senpai-calm"}
      avatarName={profile?.avatar_name ?? "Buddy"}
      avatarOutfit={profile?.avatar_outfit}
      avatarAccessory={profile?.avatar_accessory}
      avatarRoom={profile?.avatar_room}
      avatarPalette={profile?.avatar_palette}
    />
  );
}
