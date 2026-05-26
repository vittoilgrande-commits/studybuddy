"use client";

import { usePathname } from "next/navigation";
import { StudyBuddyAvatar } from "@/components/avatar/studybuddy-avatar";

interface AvatarOverlayGateProps {
  avatarName: string;
  avatarStyle: string;
  avatarOutfit?: string | null;
  avatarAccessory?: string | null;
  avatarRoom?: string | null;
  avatarPalette?: string | null;
  studyGoal: string | null;
}

export function AvatarOverlayGate(props: AvatarOverlayGateProps) {
  const pathname = usePathname();

  if (
    pathname === "/dashboard" ||
    pathname === "/dashboard/avatar" ||
    pathname === "/dashboard/onboarding" ||
    pathname.startsWith("/dashboard/study/live") ||
    pathname.startsWith("/dashboard/focus")
  ) {
    return null;
  }

  return <StudyBuddyAvatar {...props} />;
}
