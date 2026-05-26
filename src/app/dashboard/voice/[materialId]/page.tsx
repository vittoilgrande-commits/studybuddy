import { notFound } from "next/navigation";
import { PageWrapper } from "@/components/layout/page-wrapper";
import { VoiceLivePanel } from "@/components/voice/voice-live-panel";
import { createClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export default async function VoicePage({ params }: { params: Promise<{ materialId: string }> }) {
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

  if (!material) {
    notFound();
  }

  return (
    <PageWrapper
      title={`Voce live: ${material.title}`}
      description="Parla con il tuo StudyBuddy: lui ascolta, risponde e resta sincronizzato con il materiale."
    >
      <VoiceLivePanel materialId={material.id} />
    </PageWrapper>
  );
}
