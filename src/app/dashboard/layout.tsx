import { redirect } from "next/navigation";
import { AvatarOverlayGate } from "@/components/avatar/avatar-overlay-gate";
import { Navbar } from "@/components/layout/navbar";
import { Sidebar } from "@/components/layout/sidebar";
import { createClient } from "@/lib/supabase/server";
import { isConfiguredAdmin } from "@/services/admin-auth";

export const dynamic = "force-dynamic";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("avatar_name,avatar_style,avatar_outfit,avatar_accessory,avatar_room,avatar_palette,study_goal,onboarding_completed")
    .eq("user_id", user.id)
    .maybeSingle();
  const isAdmin = isConfiguredAdmin({ id: user.id, email: user.email });

  return (
    <div className="flex min-h-screen bg-[#080b16] text-[#191514]">
      <div className="pointer-events-none fixed inset-0 bg-[radial-gradient(circle_at_20%_10%,rgba(124,92,255,0.28),transparent_28%),radial-gradient(circle_at_80%_15%,rgba(255,175,95,0.20),transparent_30%),linear-gradient(135deg,#080b16_0%,#121022_42%,#281b21_100%)]" />
      <div className="pointer-events-none fixed inset-0 bg-[linear-gradient(rgba(255,255,255,0.035)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.028)_1px,transparent_1px)] bg-[size:4rem_4rem] opacity-45" />
      <Sidebar displayName={profile?.avatar_name ?? user.user_metadata.full_name ?? user.email} isAdmin={isAdmin} />
      <div className="relative flex min-w-0 flex-1 flex-col">
        <Navbar email={user.email} avatarUrl={user.user_metadata.avatar_url} isAdmin={isAdmin} />
        <main className="flex-1 px-3 pb-32 pt-3 sm:px-4 lg:px-5">{children}</main>
      </div>
      {profile && profile.onboarding_completed ? (
        <AvatarOverlayGate
          avatarName={profile.avatar_name ?? "Buddy"}
          avatarStyle={profile.avatar_style}
          avatarOutfit={profile.avatar_outfit}
          avatarAccessory={profile.avatar_accessory}
          avatarRoom={profile.avatar_room}
          avatarPalette={profile.avatar_palette}
          studyGoal={profile.study_goal}
        />
      ) : null}
    </div>
  );
}
