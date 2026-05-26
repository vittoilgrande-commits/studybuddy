import Link from "next/link";
import { redirect } from "next/navigation";
import {
  BookOpen,
  Sparkles,
} from "lucide-react";
import { AvatarStage } from "@/components/avatar/avatar-stage";
import { PdfMemoryPanel } from "@/components/pdf/pdf-memory-panel";
import { PdfContextActions, PdfStudyToolRail } from "@/components/pdf/pdf-study-tools";
import { PremiumPanel } from "@/components/premium/premium-panel";
import { Button } from "@/components/ui/button";
import { createClient } from "@/lib/supabase/server";
import type { MaterialType } from "@/types/database";

export const dynamic = "force-dynamic";

export default async function PdfStudyPage({
  searchParams,
}: {
  searchParams: Promise<{ materialId?: string }>;
}) {
  const resolvedSearchParams = await searchParams;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const materialQuery = supabase
    .from("materials")
    .select("id,title,type,status,storage_path,created_at")
    .eq("user_id", user.id)
    .eq("status", "ready")
    .order("created_at", { ascending: false });

  const { data: material } = resolvedSearchParams.materialId
    ? await materialQuery.eq("id", resolvedSearchParams.materialId).maybeSingle()
    : await materialQuery.limit(1).maybeSingle();

  const { data: profile } = await supabase
    .from("profiles")
    .select("avatar_name,avatar_style,avatar_outfit,avatar_accessory,avatar_room,avatar_palette")
    .eq("user_id", user.id)
    .maybeSingle();

  const [{ data: chunks }, signedDocument, { data: notes }, { data: highlights }] = await Promise.all([
    material
      ? supabase
          .from("chunks")
          .select("chunk_index,content")
          .eq("material_id", material.id)
          .order("chunk_index", { ascending: true })
          .limit(4)
      : Promise.resolve({ data: [] }),
    material?.storage_path && material.type === "pdf"
      ? supabase.storage.from("materials").createSignedUrl(material.storage_path, 60 * 60)
      : Promise.resolve({ data: null, error: null }),
    material
      ? supabase
          .from("notes")
          .select("id,content,page_number,created_at")
          .eq("material_id", material.id)
          .eq("user_id", user.id)
          .order("created_at", { ascending: false })
          .limit(8)
      : Promise.resolve({ data: [] }),
    material
      ? supabase
          .from("highlights")
          .select("id,excerpt,note,page_number,color,created_at")
          .eq("material_id", material.id)
          .eq("user_id", user.id)
          .order("created_at", { ascending: false })
          .limit(8)
      : Promise.resolve({ data: [] }),
  ]);

  const signedUrl = signedDocument.data?.signedUrl ?? null;
  const previewText = (chunks ?? []).map((chunk) => chunk.content).join("\n\n").slice(0, 1800);

  return (
    <section className="relative min-h-[calc(100vh-7rem)] overflow-hidden rounded-[1.55rem] bg-[#f6f1eb] shadow-[0_28px_80px_rgba(77,61,47,0.16)]">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_24%_10%,rgba(255,255,255,0.86),transparent_28%),radial-gradient(circle_at_72%_16%,rgba(207,192,255,0.34),transparent_30%)]" />
      <div className="relative grid min-h-[calc(100vh-7rem)] grid-cols-1 lg:grid-cols-[4.5rem_minmax(0,1fr)_24rem]">
        <aside className="hidden border-r border-white/60 bg-white/42 px-3 py-6 backdrop-blur-xl lg:block">
          <PdfStudyToolRail materialId={material?.id ?? null} />
        </aside>

        <main className="p-5">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-sm text-muted-foreground">Studio contestuale</p>
              <h1 className="text-2xl font-semibold tracking-normal">
                {material?.title ?? "Carica un materiale per studiare"}
              </h1>
            </div>
            <div className="flex items-center gap-2 rounded-full bg-white/70 px-3 py-2 text-sm shadow-sm backdrop-blur">
              <span className="rounded-full bg-[#eee3ff] px-3 py-1 text-[#6b55e7]">
                {material ? formatMaterialType(material.type) : "Vuoto"}
              </span>
              <span className="text-muted-foreground">{signedUrl ? "Documento originale" : "Contesto indicizzato"}</span>
            </div>
          </div>

          <PremiumPanel className="min-h-[39rem] overflow-hidden p-0">
            <div className="flex items-center justify-between border-b border-[#eadfd4] bg-white/58 px-5 py-3">
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <BookOpen className="h-4 w-4" />
                {material ? "Materiale pronto" : "Nessun documento selezionato"}
              </div>
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <span>{chunks?.length ?? 0} blocchi indicizzati</span>
              </div>
            </div>

            {material && signedUrl ? (
              <iframe
                src={`${signedUrl}#toolbar=1&navpanes=0`}
                title={material.title}
                className="h-[42rem] w-full bg-white"
              />
            ) : (
              <article className="min-h-[42rem] bg-[#fbf7f2] px-6 py-6 md:px-10">
                {previewText ? (
                  <div className="mx-auto max-w-4xl rounded-[1.1rem] bg-white px-8 py-7 shadow-[0_18px_55px_rgba(77,61,47,0.10)]">
                    <p className="text-sm font-medium text-[#7c5cff]">Estratto dal materiale</p>
                    <h2 className="mt-1 text-2xl font-semibold">Contesto che StudyBuddy usera&apos; per aiutarti</h2>
                    <p className="mt-5 whitespace-pre-line text-base leading-8 text-[#312b26]">{previewText}</p>
                  </div>
                ) : (
                  <div className="mx-auto mt-16 max-w-xl rounded-[1.2rem] border border-dashed border-[#d7cabf] bg-white/62 p-8 text-center">
                    <Sparkles className="mx-auto h-8 w-8 text-[#7c5cff]" />
                    <h2 className="mt-4 text-xl font-semibold">Serve un materiale reale.</h2>
                    <p className="mt-2 text-sm leading-6 text-muted-foreground">
                      Carica un PDF o un testo: quando l&apos;indicizzazione e&apos; pronta, questa stanza diventa il tuo reader assistito.
                    </p>
                    <Button asChild className="mt-5 rounded-full bg-[#7c5cff] hover:bg-[#6f52ef]">
                      <Link href="/dashboard/materials/upload">Carica materiale</Link>
                    </Button>
                  </div>
                )}
              </article>
            )}
          </PremiumPanel>
        </main>

        <aside className="space-y-4 bg-[#efe3d8]/86 p-5 backdrop-blur">
          <PremiumPanel className="overflow-hidden p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">StudyBuddy</p>
                <h2 className="text-xl font-semibold">{profile?.avatar_name ?? "Buddy"} ti segue</h2>
              </div>
              <span className="rounded-full bg-[#dff6e8] px-3 py-1 text-xs text-[#178957]">Online</span>
            </div>
            <div className="mt-4">
              <AvatarStage
                avatarStyle={profile?.avatar_style ?? "senpai-calm"}
                avatarOutfit={profile?.avatar_outfit}
                avatarAccessory={profile?.avatar_accessory}
                avatarRoom={profile?.avatar_room}
                avatarPalette={profile?.avatar_palette}
                mode="full"
                className="h-52 min-h-0"
                showChrome={false}
                avatarClassName="h-[112%] max-w-[15rem]"
                imageClassName="object-contain object-bottom"
              />
            </div>
          </PremiumPanel>

          <PremiumPanel className="p-4">
            <p className="text-sm text-muted-foreground">Azioni contestuali</p>
            <PdfContextActions materialId={material?.id ?? null} />
          </PremiumPanel>

          <PremiumPanel className="p-4">
            <PdfMemoryPanel
              materialId={material?.id ?? null}
              initialNotes={notes ?? []}
              initialHighlights={highlights ?? []}
            />
          </PremiumPanel>

          <PremiumPanel className="p-4">
            <div className="rounded-[1rem] bg-[#7c5cff] p-4 text-white shadow-[0_18px_45px_rgba(124,92,255,0.25)]">
              <p className="text-sm opacity-80">Suggerimento</p>
              <p className="mt-2 text-sm leading-6">
                Il reader mostra prima il documento originale. Se il browser non puo&apos; aprirlo, StudyBuddy usa i blocchi indicizzati come contesto.
              </p>
            </div>
            <Button asChild className="mt-3 h-12 w-full rounded-full bg-[#7c5cff] hover:bg-[#6f52ef]">
              <Link href={material ? `/dashboard/chat/${material.id}` : "/dashboard/materials"}>Apri chat contestuale</Link>
            </Button>
          </PremiumPanel>
        </aside>
      </div>
    </section>
  );
}

function formatMaterialType(type: MaterialType) {
  if (type === "pdf") {
    return "PDF";
  }

  if (type === "youtube") {
    return "Video";
  }

  if (type === "image") {
    return "Immagine";
  }

  return "Testo";
}
