import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import {
  AlertCircle,
  BookOpen,
  Brain,
  FileText,
  Layers,
  Loader2,
  MessageCircle,
  Mic,
  RotateCcw,
  Speech,
  Sparkles,
} from "lucide-react";
import { retryMaterial } from "@/app/dashboard/materials/actions";
import { AvatarStage } from "@/components/avatar/avatar-stage";
import { PremiumPanel } from "@/components/premium/premium-panel";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { createClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

interface MaterialDetailPageProps {
  params: Promise<{
    id: string;
  }>;
}

export default async function MaterialDetailPage({ params }: MaterialDetailPageProps) {
  const resolvedParams = await params;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const [{ data: material }, { data: profile }] = await Promise.all([
    supabase
      .from("materials")
      .select("id,title,type,status,created_at,error_message")
      .eq("id", resolvedParams.id)
      .eq("user_id", user.id)
      .single(),
    supabase
      .from("profiles")
      .select("avatar_name,avatar_style,avatar_outfit,avatar_accessory,avatar_room,avatar_palette")
      .eq("user_id", user.id)
      .maybeSingle(),
  ]);

  if (!material) {
    notFound();
  }

  const { count: chunkCount } = await supabase
    .from("chunks")
    .select("id", { count: "exact", head: true })
    .eq("material_id", material.id);

  return (
    <section className="relative min-h-[calc(100vh-7rem)] overflow-hidden rounded-[1.55rem] bg-[#f6f1eb] p-6 shadow-[0_28px_80px_rgba(77,61,47,0.12)]">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_22%_12%,rgba(255,255,255,0.86),transparent_28%),radial-gradient(circle_at_78%_16%,rgba(199,181,255,0.34),transparent_32%)]" />
      <div className="relative mb-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-sm text-muted-foreground">Materiale studio</p>
          <h1 className="max-w-3xl text-3xl font-semibold tracking-normal">{material.title}</h1>
        </div>
        <Badge className="rounded-full bg-white/75 px-4 py-2 text-[#6b55e7]">{formatType(material.type)}</Badge>
      </div>

      <div className="relative grid gap-5 2xl:grid-cols-[minmax(0,1fr)_24rem]">
        <PremiumPanel className="overflow-hidden p-0">
          <div className="border-b border-white/60 bg-white/42 px-5 py-4">
            <div className="flex flex-wrap items-center gap-3">
              <StatusBadge status={material.status} />
              <span className="text-sm text-muted-foreground">Caricato il {new Date(material.created_at).toLocaleDateString()}</span>
              {material.status === "ready" ? (
                <span className="text-sm text-muted-foreground">{chunkCount ?? 0} sezioni pronte per il contesto AI</span>
              ) : null}
            </div>
          </div>

          <div className="grid gap-5 p-5 lg:grid-cols-[minmax(0,1fr)_18rem]">
            <div className="rounded-[1.2rem] bg-white/62 p-5 shadow-sm">
              {material.status === "ready" ? (
                <div>
                  <div className="flex h-16 w-16 items-center justify-center rounded-[1.1rem] bg-[#eee3ff] text-[#6b55e7]">
                    <BookOpen className="h-8 w-8" />
                  </div>
                  <h2 className="mt-5 text-2xl font-semibold">Il materiale e&apos; pronto.</h2>
                  <p className="mt-2 max-w-2xl text-sm leading-6 text-muted-foreground">
                    StudyBuddy puo&apos; usarlo come memoria contestuale per spiegazioni, quiz, flashcard, voce e simulazioni orali.
                  </p>
                  <div className="mt-6 flex flex-wrap gap-3">
                    <Button asChild className="rounded-full bg-[#7c5cff] hover:bg-[#6f52ef]">
                      <Link href={`/dashboard/chat/${material.id}`}>
                        <MessageCircle className="h-4 w-4" />
                        Studia con Buddy
                      </Link>
                    </Button>
                    <Button asChild variant="secondary" className="rounded-full bg-white/72">
                      <Link href={`/dashboard/pdf-study?materialId=${material.id}`}>
                        <FileText className="h-4 w-4" />
                        Reader assistito
                      </Link>
                    </Button>
                  </div>
                </div>
              ) : null}

              {material.status === "processing" || material.status === "pending" ? (
                <div className="flex gap-4 rounded-[1rem] border border-white/60 bg-[#fbf7f2] p-5 text-sm">
                  <Loader2 className="mt-0.5 h-5 w-5 shrink-0 animate-spin text-[#7c5cff]" />
                  <div>
                    <h2 className="font-semibold">StudyBuddy sta preparando il materiale.</h2>
                    <p className="mt-1 leading-6 text-muted-foreground">
                      Appena l&apos;indice e&apos; pronto potrai usarlo per chat, quiz, flashcard e voce.
                    </p>
                  </div>
                </div>
              ) : null}

              {material.status === "error" ? (
                <div className="space-y-4">
                  <div className="flex gap-3 rounded-[1rem] border border-destructive/40 bg-destructive/10 p-4 text-sm text-destructive">
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                    <p>{material.error_message ?? "L'elaborazione non e' riuscita."}</p>
                  </div>
                  <form action={retryMaterial}>
                    <input type="hidden" name="materialId" value={material.id} />
                    <Button type="submit" variant="outline" className="rounded-full">
                      <RotateCcw className="h-4 w-4" />
                      Riprova
                    </Button>
                  </form>
                </div>
              ) : null}
            </div>

            <div className="grid gap-3">
              <StudyAction href={`/dashboard/quiz/${material.id}`} icon={Brain} label="Quiz adattivo" disabled={material.status !== "ready"} />
              <StudyAction href={`/dashboard/oral-exam/${material.id}`} icon={Speech} label="Esame orale" disabled={material.status !== "ready"} />
              <StudyAction href={`/dashboard/voice/${material.id}`} icon={Mic} label="Voce live" disabled={material.status !== "ready"} />
              <StudyAction href={`/dashboard/flashcards/${material.id}`} icon={Layers} label="Flashcard" disabled={material.status !== "ready"} />
            </div>
          </div>
        </PremiumPanel>

        <aside className="space-y-4">
          <PremiumPanel className="overflow-hidden p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Compagno</p>
                <h2 className="text-xl font-semibold">{profile?.avatar_name ?? "StudyBuddy"}</h2>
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
            <div className="rounded-[1rem] bg-[#7c5cff] p-4 text-white shadow-[0_18px_45px_rgba(124,92,255,0.25)]">
              <Sparkles className="h-5 w-5" />
              <p className="mt-3 text-sm leading-6">
                Questo non e&apos; un file statico: quando e&apos; pronto diventa memoria attiva per tutte le esperienze di studio.
              </p>
            </div>
          </PremiumPanel>
        </aside>
      </div>
    </section>
  );
}

function StudyAction({
  href,
  icon: Icon,
  label,
  disabled,
}: {
  href: string;
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  disabled: boolean;
}) {
  const content = (
    <>
      <Icon className="h-4 w-4 text-[#7c5cff]" />
      {label}
    </>
  );

  if (disabled) {
    return (
      <span className="flex h-12 items-center gap-3 rounded-[1rem] bg-white/38 px-4 text-sm font-medium text-muted-foreground">
        {content}
      </span>
    );
  }

  return (
    <Link className="flex h-12 items-center gap-3 rounded-[1rem] bg-white/72 px-4 text-sm font-medium shadow-sm transition hover:-translate-y-0.5 hover:bg-white" href={href}>
      {content}
    </Link>
  );
}

function StatusBadge({ status }: { status: string }) {
  const label = status === "ready" ? "Pronto" : status === "error" ? "Da sistemare" : "In preparazione";
  const className =
    status === "ready"
      ? "bg-emerald-50 text-emerald-700"
      : status === "error"
        ? "bg-destructive/10 text-destructive"
        : "bg-[#eee3ff] text-[#6b55e7]";

  return <Badge className={`rounded-full px-4 py-2 ${className}`}>{label}</Badge>;
}

function formatType(type: string) {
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
