import Link from "next/link";
import { redirect } from "next/navigation";
import { FileText, ImageIcon, Link2, Plus, Search, Sparkles, Trash2, Video } from "lucide-react";
import { deleteMaterial } from "@/app/dashboard/materials/actions";
import { EmptyState } from "@/components/layout/empty-state";
import { PremiumPanel } from "@/components/premium/premium-panel";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { createClient } from "@/lib/supabase/server";
import { cn } from "@/lib/utils";
import type { MaterialStatus, MaterialType } from "@/types/database";

export const dynamic = "force-dynamic";

const filters: Array<{ label: string; value: MaterialType | "all" }> = [
  { label: "Tutti", value: "all" },
  { label: "PDF", value: "pdf" },
  { label: "Testi", value: "text" },
  { label: "Video", value: "youtube" },
  { label: "Immagini", value: "image" },
];

export default async function MaterialsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; type?: string }>;
}) {
  const resolvedSearchParams = await searchParams;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const query = (resolvedSearchParams.q ?? "").trim();
  const activeType = filters.some((filter) => filter.value === resolvedSearchParams.type)
    ? resolvedSearchParams.type
    : "all";

  let materialsQuery = supabase
    .from("materials")
    .select("id,title,type,status,created_at,error_message")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false });

  if (query) {
    materialsQuery = materialsQuery.ilike("title", `%${query}%`);
  }

  if (activeType !== "all") {
    materialsQuery = materialsQuery.eq("type", activeType as MaterialType);
  }

  const { data: materials } = await materialsQuery;

  return (
    <section className="relative min-h-[calc(100vh-7rem)] overflow-hidden rounded-[1.55rem] bg-[#f6f1eb] p-4 shadow-[0_28px_80px_rgba(77,61,47,0.12)] sm:p-6 lg:pr-[17rem] xl:pr-[18rem]">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_24%_8%,rgba(255,255,255,0.90),transparent_30%),radial-gradient(circle_at_78%_14%,rgba(199,181,255,0.32),transparent_32%),linear-gradient(135deg,#fff8f1_0%,#efe1d6_56%,#f0ebff_100%)]" />
      <div className="relative mb-5 flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="inline-flex items-center gap-2 rounded-full bg-white/68 px-3 py-1.5 text-sm font-medium text-[#6b5d53] shadow-sm backdrop-blur">
            <Sparkles className="h-4 w-4 text-[#7c5cff]" />
            Libreria studio
          </p>
          <h1 className="mt-3 text-3xl font-semibold tracking-normal sm:text-4xl">I tuoi materiali</h1>
          <p className="mt-2 max-w-xl text-sm leading-6 text-muted-foreground">
            Qui il tuo buddy costruisce memoria: PDF, immagini, video e testi diventano sessioni, quiz e ripasso.
          </p>
        </div>
        <Button asChild className="rounded-full bg-[#7c5cff] px-5 hover:bg-[#6d55ed]">
          <Link href="/dashboard/materials/upload">
            <Plus className="h-4 w-4" />
            Aggiungi
          </Link>
        </Button>
      </div>

      <PremiumPanel className="relative mb-5 p-3 sm:p-4">
        <form className="flex items-center gap-3 rounded-[1.05rem] bg-white/72 px-4 py-3 sm:rounded-full" action="/dashboard/materials">
          <Search className="h-4 w-4 text-muted-foreground" />
          <input
            name="q"
            defaultValue={query}
            placeholder="Cerca per titolo..."
            className="min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-muted-foreground"
          />
          {activeType !== "all" ? <input type="hidden" name="type" value={activeType} /> : null}
          <button className="hidden rounded-full bg-[#eee3ff] px-4 py-1.5 text-sm font-medium text-[#6b55e7] sm:inline-flex" type="submit">
            Cerca
          </button>
        </form>
        <div className="mt-4 flex gap-2 overflow-x-auto pb-1 text-sm [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {filters.map((filter) => {
            const selected = filter.value === activeType;
            const href =
              filter.value === "all"
                ? `/dashboard/materials${query ? `?q=${encodeURIComponent(query)}` : ""}`
                : `/dashboard/materials?type=${filter.value}${query ? `&q=${encodeURIComponent(query)}` : ""}`;
            return (
              <Link key={filter.value} href={href} className={`shrink-0 rounded-full px-4 py-2 ${selected ? "bg-[#7c5cff] text-white shadow-[0_12px_30px_rgba(124,92,255,0.22)]" : "bg-white/65"}`}>
                {filter.label}
              </Link>
            );
          })}
        </div>
      </PremiumPanel>

      <div className="relative">
        {materials && materials.length > 0 ? (
          <div className="space-y-3">
            {materials.map((material) => (
              <PremiumPanel key={material.id} className="p-4">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                  <Link className="min-w-0 flex-1" href={`/dashboard/materials/${material.id}`}>
                    <div className="flex items-center gap-3">
                      <MaterialIcon type={material.type} />
                      <div className="min-w-0">
                        <p className="truncate font-medium">{material.title}</p>
                        <p className="mt-1 text-sm text-muted-foreground">
                          Caricato il {new Date(material.created_at).toLocaleDateString()}
                        </p>
                      </div>
                    </div>
                    {material.error_message ? (
                      <p className="mt-2 line-clamp-2 text-sm text-destructive">{material.error_message}</p>
                    ) : null}
                  </Link>
                  <div className="flex items-center justify-between gap-2 sm:justify-end">
                    <StatusBadge status={material.status} />
                    <form action={deleteMaterial}>
                      <input type="hidden" name="materialId" value={material.id} />
                      <Button variant="ghost" size="icon" aria-label={`Elimina ${material.title}`}>
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </form>
                  </div>
                </div>
              </PremiumPanel>
            ))}
          </div>
        ) : (
          <EmptyState
            icon={FileText}
            title={query || activeType !== "all" ? "Nessun materiale trovato" : "La libreria e' vuota"}
            description={
              query || activeType !== "all"
                ? "Modifica ricerca o filtro per ritrovare i tuoi contenuti."
                : "Carica il primo materiale per creare un indice studiabile con StudyBuddy."
            }
            action={
              <Button asChild className="rounded-full bg-[#7c5cff] px-5 hover:bg-[#6d55ed]">
                <Link href="/dashboard/materials/upload">
                  <Plus className="h-4 w-4" />
                  Aggiungi materiale
                </Link>
              </Button>
            }
            className="min-h-[18rem] rounded-[1.25rem] border-white/60 bg-white/58 shadow-[0_24px_60px_rgba(75,57,42,0.10)] backdrop-blur-xl"
          />
        )}
      </div>
    </section>
  );
}

function MaterialIcon({ type }: { type: MaterialType }) {
  const Icon = type === "youtube" ? Video : type === "image" ? ImageIcon : type === "text" ? FileText : Link2;
  return (
    <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-[0.9rem] bg-[#7c5cff] text-white">
      <Icon className="h-5 w-5" />
    </span>
  );
}

function StatusBadge({ status }: { status: MaterialStatus }) {
  const label = status === "ready" ? "Pronto" : status === "error" ? "Errore" : "In preparazione";
  return (
    <Badge
      className={cn(
        "rounded-full px-3 py-1",
        status === "ready" && "border-emerald-300 bg-emerald-50 text-emerald-700",
        status === "processing" && "border-blue-300 bg-blue-50 text-blue-700",
        status === "pending" && "border-amber-300 bg-amber-50 text-amber-700",
        status === "error" && "border-destructive/40 bg-destructive/10 text-destructive",
      )}
    >
      {label}
    </Badge>
  );
}
