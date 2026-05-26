"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import type { ComponentType } from "react";
import { BookOpen, Brain, FileQuestion, Highlighter, ListChecks, MessageCircle, Search, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type ToolKey = "read" | "search" | "highlight" | "chat" | "quiz";

interface PdfStudyToolsProps {
  materialId?: string | null;
}

const tools: Array<{ key: ToolKey; label: string; icon: ComponentType<{ className?: string }>; copy: string }> = [
  { key: "read", label: "Reader", icon: BookOpen, copy: "Modalita lettura attiva: tieni il documento al centro e usa StudyBuddy a lato." },
  { key: "search", label: "Cerca", icon: Search, copy: "Cerca un termine nel materiale indicizzato e poi chiedi a StudyBuddy di spiegarlo." },
  { key: "highlight", label: "Highlight", icon: Highlighter, copy: "Seleziona un passaggio nel PDF e copialo nella chat per una spiegazione contestuale." },
  { key: "chat", label: "Chat", icon: MessageCircle, copy: "Apri la chat contestuale e fai domande sul documento." },
  { key: "quiz", label: "Quiz", icon: Brain, copy: "Genera quiz o flashcard dal materiale pronto." },
];

export function PdfStudyToolRail({ materialId }: PdfStudyToolsProps) {
  const [activeTool, setActiveTool] = useState<ToolKey>("read");
  const [query, setQuery] = useState("");
  const active = useMemo(() => tools.find((tool) => tool.key === activeTool) ?? tools[0], [activeTool]);

  return (
    <div className="space-y-4">
      <nav className="space-y-3" aria-label="Strumenti PDF">
        {tools.map((tool) => {
          const Icon = tool.icon;
          const selected = activeTool === tool.key;

          return (
            <button
              key={tool.key}
              type="button"
              onClick={() => setActiveTool(tool.key)}
              className={cn(
                "flex h-11 w-11 items-center justify-center rounded-[1rem] shadow-sm transition hover:-translate-y-0.5",
                selected ? "bg-[#7c5cff] text-white shadow-[0_16px_34px_rgba(124,92,255,0.28)]" : "bg-white/72 text-[#4a4038]",
              )}
              aria-pressed={selected}
              aria-label={tool.label}
              title={tool.label}
            >
              <Icon className="h-5 w-5" />
            </button>
          );
        })}
      </nav>
      <div className="hidden w-56 rounded-[1rem] border border-white/60 bg-white/78 p-3 text-sm shadow-[0_18px_48px_rgba(77,61,47,0.12)] backdrop-blur-xl xl:block">
        <p className="font-semibold">{active.label}</p>
        <p className="mt-1 leading-5 text-[#6a5d54]">{active.copy}</p>
        {activeTool === "search" ? (
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Cerca nel documento..."
            className="mt-3 h-10 w-full rounded-full border border-[#ded2c8] bg-white/82 px-3 text-sm outline-none focus:ring-2 focus:ring-[#7c5cff]/25"
          />
        ) : null}
        {materialId && (activeTool === "chat" || activeTool === "quiz") ? (
          <Button asChild className="mt-3 h-10 w-full rounded-full bg-[#7c5cff] hover:bg-[#6f52ef]">
            <Link href={activeTool === "chat" ? `/dashboard/chat/${materialId}` : `/dashboard/quiz/${materialId}`}>
              Apri {activeTool === "chat" ? "chat" : "quiz"}
            </Link>
          </Button>
        ) : null}
      </div>
    </div>
  );
}

export function PdfContextActions({ materialId }: PdfStudyToolsProps) {
  const disabledHref = "/dashboard/materials";
  const hrefFor = (path: string) => (materialId ? path : disabledHref);

  return (
    <div className="mt-3 grid gap-2">
      <ActionLink icon={Sparkles} label="Spiegami questo materiale" href={hrefFor(`/dashboard/chat/${materialId}`)} />
      <ActionLink icon={ListChecks} label="Genera flashcard" href={hrefFor(`/dashboard/flashcards/${materialId}`)} />
      <ActionLink icon={FileQuestion} label="Fammi un quiz" href={hrefFor(`/dashboard/quiz/${materialId}`)} />
      <ActionLink icon={Highlighter} label="Apri note e dettagli" href={hrefFor(`/dashboard/materials/${materialId}`)} />
    </div>
  );
}

function ActionLink({
  icon: Icon,
  label,
  href,
}: {
  icon: ComponentType<{ className?: string }>;
  label: string;
  href: string;
}) {
  return (
    <Link className="flex h-12 items-center gap-3 rounded-[1rem] bg-white/72 px-4 text-left text-sm font-medium shadow-sm transition hover:-translate-y-0.5 hover:bg-white" href={href}>
      <Icon className="h-4 w-4 text-[#7c5cff]" />
      {label}
    </Link>
  );
}
