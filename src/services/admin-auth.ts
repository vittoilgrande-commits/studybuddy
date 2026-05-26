import "server-only";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

function parseList(value: string | undefined) {
  return new Set(
    (value ?? "")
      .split(",")
      .map((item) => item.trim().toLowerCase())
      .filter(Boolean),
  );
}

export function isConfiguredAdmin(user: { id: string; email?: string | null }) {
  const adminEmails = parseList(process.env.STUDYBUDDY_ADMIN_EMAILS);
  const adminIds = parseList(process.env.STUDYBUDDY_ADMIN_USER_IDS);
  const hasExplicitAdmins = adminEmails.size > 0 || adminIds.size > 0;
  const email = user.email?.toLowerCase() ?? "";

  if (adminEmails.has("*") || adminEmails.has(email) || adminIds.has(user.id.toLowerCase())) {
    return true;
  }

  return !hasExplicitAdmins && process.env.NODE_ENV !== "production";
}

export async function requireAdmin() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  if (!isConfiguredAdmin({ id: user.id, email: user.email })) {
    redirect("/dashboard");
  }

  return user;
}
