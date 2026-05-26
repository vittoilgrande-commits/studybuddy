import { notFound } from "next/navigation";
import { ChatPanel } from "@/components/chat/chat-panel";
import { PageWrapper } from "@/components/layout/page-wrapper";
import { createClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

interface ChatPageProps {
  params: Promise<{
    materialId: string;
  }>;
}

export default async function ChatPage({ params }: ChatPageProps) {
  const resolvedParams = await params;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { data: material } = await supabase
    .from("materials")
    .select("id,title,status")
    .eq("id", resolvedParams.materialId)
    .eq("user_id", user?.id ?? "")
    .single();

  if (!material) {
    notFound();
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("avatar_name,avatar_style,avatar_outfit,avatar_accessory,avatar_room,avatar_palette,study_goal")
    .eq("user_id", user?.id ?? "")
    .single();

  const { data: session } = await supabase
    .from("sessions")
    .select("id")
    .eq("user_id", user?.id ?? "")
    .eq("material_id", material.id)
    .eq("type", "chat")
    .order("started_at", { ascending: false })
    .limit(1)
    .maybeSingle();

  const { data: messages } = session
    ? await supabase
        .from("messages")
        .select("id,role,content")
        .eq("session_id", session.id)
        .order("created_at", { ascending: true })
    : { data: [] };

  return (
    <PageWrapper
      title={material.title}
      description={
        material.status === "ready"
          ? "Studia questo materiale con un compagno che usa solo il contesto indicizzato."
          : "Il materiale deve finire la preparazione prima di attivare la chat."
      }
    >
      <ChatPanel
        materialId={material.id}
        materialTitle={material.title}
        materialStatus={material.status}
        initialSessionId={session?.id ?? null}
        initialMessages={messages ?? []}
        avatarName={profile?.avatar_name ?? "Buddy"}
        avatarStyle={profile?.avatar_style ?? "senpai-calm"}
        avatarOutfit={profile?.avatar_outfit}
        avatarAccessory={profile?.avatar_accessory}
        avatarRoom={profile?.avatar_room}
        avatarPalette={profile?.avatar_palette}
        studyGoal={profile?.study_goal ?? null}
      />
    </PageWrapper>
  );
}
