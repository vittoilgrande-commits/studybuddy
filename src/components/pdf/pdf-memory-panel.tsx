"use client";

import { useMemo, useState } from "react";
import { Highlighter, Loader2, NotebookPen, Plus, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export interface PdfNoteItem {
  id: string;
  content: string;
  page_number: number | null;
  created_at: string;
}

export interface PdfHighlightItem {
  id: string;
  excerpt: string;
  note: string | null;
  page_number: number | null;
  color: string;
  created_at: string;
}

interface PdfMemoryPanelProps {
  materialId: string | null;
  initialNotes: PdfNoteItem[];
  initialHighlights: PdfHighlightItem[];
}

const highlightColors = ["#f8d96a", "#c9b8ff", "#8ee7c0", "#ffa8a8"];

export function PdfMemoryPanel({
  materialId,
  initialNotes,
  initialHighlights,
}: PdfMemoryPanelProps) {
  const [notes, setNotes] = useState(initialNotes);
  const [highlights, setHighlights] = useState(initialHighlights);
  const [noteText, setNoteText] = useState("");
  const [excerpt, setExcerpt] = useState("");
  const [highlightNote, setHighlightNote] = useState("");
  const [color, setColor] = useState(highlightColors[0]);
  const [isSavingNote, setIsSavingNote] = useState(false);
  const [isSavingHighlight, setIsSavingHighlight] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const sortedMemories = useMemo(
    () => [
      ...notes.map((note) => ({ type: "note" as const, created_at: note.created_at, data: note })),
      ...highlights.map((highlight) => ({ type: "highlight" as const, created_at: highlight.created_at, data: highlight })),
    ].sort((a, b) => Date.parse(b.created_at) - Date.parse(a.created_at)),
    [highlights, notes],
  );

  async function saveNote() {
    if (!materialId || !noteText.trim()) {
      return;
    }

    setIsSavingNote(true);
    setError(null);

    try {
      const response = await fetch("/api/pdf/notes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ materialId, content: noteText }),
      });
      const payload = (await response.json().catch(() => null)) as { note?: PdfNoteItem; error?: string } | null;

      if (!response.ok || !payload?.note) {
        throw new Error(payload?.error ?? "Non riesco a salvare la nota.");
      }

      setNotes((current) => [payload.note as PdfNoteItem, ...current]);
      setNoteText("");
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : "Non riesco a salvare la nota.");
    } finally {
      setIsSavingNote(false);
    }
  }

  async function saveHighlight() {
    if (!materialId || !excerpt.trim()) {
      return;
    }

    setIsSavingHighlight(true);
    setError(null);

    try {
      const response = await fetch("/api/pdf/highlights", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ materialId, excerpt, note: highlightNote, color }),
      });
      const payload = (await response.json().catch(() => null)) as { highlight?: PdfHighlightItem; error?: string } | null;

      if (!response.ok || !payload?.highlight) {
        throw new Error(payload?.error ?? "Non riesco a salvare l'highlight.");
      }

      setHighlights((current) => [payload.highlight as PdfHighlightItem, ...current]);
      setExcerpt("");
      setHighlightNote("");
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : "Non riesco a salvare l'highlight.");
    } finally {
      setIsSavingHighlight(false);
    }
  }

  return (
    <div className="space-y-4">
      <div>
        <p className="text-sm text-muted-foreground">Memoria PDF</p>
        <h2 className="text-lg font-semibold">Note e highlight</h2>
      </div>

      {!materialId ? (
        <div className="rounded-[1rem] bg-white/62 p-4 text-sm leading-6 text-[#6a5d54]">
          Carica un materiale pronto per salvare note e passaggi importanti.
        </div>
      ) : (
        <>
          <div className="rounded-[1rem] bg-white/62 p-3">
            <label className="flex items-center gap-2 text-sm font-semibold">
              <NotebookPen className="h-4 w-4 text-[#7c5cff]" />
              Nota rapida
            </label>
            <textarea
              value={noteText}
              onChange={(event) => setNoteText(event.target.value)}
              placeholder="Scrivi cosa vuoi ricordare..."
              className="mt-3 min-h-24 w-full resize-none rounded-[0.9rem] border border-white/70 bg-white/80 p-3 text-sm outline-none focus:ring-2 focus:ring-[#7c5cff]/25"
            />
            <Button
              type="button"
              onClick={() => void saveNote()}
              disabled={isSavingNote || !noteText.trim()}
              className="mt-3 h-10 w-full rounded-full bg-[#7c5cff] hover:bg-[#6f52ef]"
            >
              {isSavingNote ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />}
              Salva nota
            </Button>
          </div>

          <div className="rounded-[1rem] bg-white/62 p-3">
            <label className="flex items-center gap-2 text-sm font-semibold">
              <Highlighter className="h-4 w-4 text-[#7c5cff]" />
              Highlight
            </label>
            <textarea
              value={excerpt}
              onChange={(event) => setExcerpt(event.target.value)}
              placeholder="Incolla qui il passaggio selezionato..."
              className="mt-3 min-h-20 w-full resize-none rounded-[0.9rem] border border-white/70 bg-white/80 p-3 text-sm outline-none focus:ring-2 focus:ring-[#7c5cff]/25"
            />
            <input
              value={highlightNote}
              onChange={(event) => setHighlightNote(event.target.value)}
              placeholder="Nota opzionale..."
              className="mt-2 h-10 w-full rounded-full border border-white/70 bg-white/80 px-3 text-sm outline-none focus:ring-2 focus:ring-[#7c5cff]/25"
            />
            <div className="mt-3 flex items-center justify-between gap-3">
              <div className="flex gap-2">
                {highlightColors.map((item) => (
                  <button
                    key={item}
                    type="button"
                    onClick={() => setColor(item)}
                    className={cn("h-7 w-7 rounded-full border-2 border-white shadow-sm", color === item && "ring-2 ring-[#7c5cff] ring-offset-2")}
                    style={{ backgroundColor: item }}
                    aria-label={`Colore ${item}`}
                  />
                ))}
              </div>
              <Button
                type="button"
                size="sm"
                onClick={() => void saveHighlight()}
                disabled={isSavingHighlight || !excerpt.trim()}
                className="rounded-full bg-[#7c5cff] hover:bg-[#6f52ef]"
              >
                {isSavingHighlight ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
                Salva
              </Button>
            </div>
          </div>
        </>
      )}

      {error ? (
        <p className="rounded-[1rem] border border-destructive/40 bg-destructive/10 px-3 py-2 text-sm text-destructive">
          {error}
        </p>
      ) : null}

      <div className="space-y-2">
        {sortedMemories.slice(0, 5).map((memory) =>
          memory.type === "note" ? (
            <div key={`note-${memory.data.id}`} className="rounded-[1rem] bg-white/58 p-3 text-sm leading-6">
              <p className="font-semibold text-[#7c5cff]">Nota</p>
              <p className="mt-1 text-[#4f453f]">{memory.data.content}</p>
            </div>
          ) : (
            <div key={`highlight-${memory.data.id}`} className="rounded-[1rem] bg-white/58 p-3 text-sm leading-6">
              <p className="font-semibold" style={{ color: memory.data.color }}>Highlight</p>
              <p className="mt-1 text-[#4f453f]">{memory.data.excerpt}</p>
              {memory.data.note ? <p className="mt-2 text-[#7a6d64]">{memory.data.note}</p> : null}
            </div>
          ),
        )}
      </div>
    </div>
  );
}
