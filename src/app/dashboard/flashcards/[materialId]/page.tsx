import { notFound } from "next/navigation";
import { PageWrapper } from "@/components/layout/page-wrapper";
import { FlashcardsPanel } from "@/components/quiz/flashcards-panel";
import { createClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export default async function FlashcardsPage({ params }: { params: Promise<{ materialId: string }> }) {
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

  const { data: flashcards } = await supabase
    .from("flashcards")
    .select("id,front,back,topic,mastery")
    .eq("material_id", material.id)
    .eq("user_id", user?.id ?? "")
    .order("created_at", { ascending: true });

  return (
    <PageWrapper title={`Flashcard: ${material.title}`} description="Carte di ripasso ottimizzate per studio rapido e mobile.">
      <FlashcardsPanel materialId={material.id} initialFlashcards={flashcards ?? []} />
    </PageWrapper>
  );
}
