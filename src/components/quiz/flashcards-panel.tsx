"use client";

import { useState } from "react";
import { Loader2, RotateCcw } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

interface Flashcard {
  id: string;
  front: string;
  back: string;
  topic: string | null;
  mastery: number;
}

export function FlashcardsPanel({
  materialId,
  initialFlashcards,
}: {
  materialId: string;
  initialFlashcards: Flashcard[];
}) {
  const [flashcards, setFlashcards] = useState(initialFlashcards);
  const [index, setIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const card = flashcards[index];

  const generate = async () => {
    setIsLoading(true);
    setError(null);

    try {
      const response = await fetch("/api/flashcards/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ materialId }),
      });
      const payload = (await response.json()) as { flashcards?: Flashcard[]; error?: string };

      if (!response.ok || !payload.flashcards) {
        throw new Error(payload.error ?? "Non riesco a generare le flashcard.");
      }

      setFlashcards(payload.flashcards);
      setIndex(0);
      setIsFlipped(false);
    } catch (generateError) {
      setError(generateError instanceof Error ? generateError.message : "Non riesco a generare le flashcard.");
    } finally {
      setIsLoading(false);
    }
  };

  const review = async (knew: boolean) => {
    if (!card) {
      return;
    }

    const response = await fetch("/api/flashcards/review", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ flashcardId: card.id, knew }),
    });
    const payload = (await response.json().catch(() => null)) as { mastery?: number } | null;

    if (!response.ok) {
      setError("Non riesco a salvare il ripasso di questa carta. Riprova tra poco.");
      return;
    }

    setFlashcards((current) =>
      current.map((item) => (item.id === card.id ? { ...item, mastery: payload?.mastery ?? item.mastery } : item)),
    );
    setIndex((current) => (current + 1) % flashcards.length);
    setIsFlipped(false);
  };

  return (
    <div className="mx-auto flex max-w-xl flex-col gap-4">
      {error ? (
        <p className="rounded-[1rem] border border-destructive/40 bg-destructive/10 px-4 py-3 text-sm text-destructive">
          {error}
        </p>
      ) : null}

      {!card ? (
        <div className="relative overflow-hidden rounded-[1.6rem] border border-white/60 bg-white/64 p-8 text-center shadow-[0_24px_70px_rgba(77,61,47,0.14)] backdrop-blur-xl">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_12%,rgba(255,255,255,0.9),transparent_34%),radial-gradient(circle_at_80%_20%,rgba(124,92,255,0.18),transparent_36%)]" />
          <div className="relative mx-auto flex min-h-72 max-w-md flex-col items-center justify-center gap-5">
            <span className="rounded-full bg-[#eee3ff] px-4 py-2 text-sm font-medium text-[#6b55e7]">
              Ripasso intelligente
            </span>
            <div>
              <h2 className="text-2xl font-semibold tracking-normal">Non ci sono ancora flashcard.</h2>
              <p className="mt-2 text-sm leading-6 text-muted-foreground">
                Vengono generate automaticamente dal materiale caricato. Se manca la chiave API, vedrai un messaggio chiaro e potrai continuare con le altre funzioni.
              </p>
            </div>
            <Button onClick={() => void generate()} disabled={isLoading} className="rounded-full bg-[#7c5cff] px-5 hover:bg-[#6f52ef]">
              {isLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
              Genera flashcard
            </Button>
          </div>
        </div>
      ) : (
        <>
          <button
            type="button"
            className="flex min-h-96 cursor-pointer flex-col justify-between rounded-[1.6rem] border border-white/60 bg-white/68 p-7 text-left shadow-[0_24px_70px_rgba(77,61,47,0.14)] backdrop-blur-xl transition hover:-translate-y-0.5 hover:bg-white/78"
            onClick={() => setIsFlipped((value) => !value)}
          >
              <div className="flex items-center justify-between gap-3">
                <Badge className="rounded-full bg-[#eee3ff] px-3 py-1 text-[#6b55e7]">{card.topic ?? "Generale"}</Badge>
                <span className="text-sm text-muted-foreground">
                  {index + 1}/{flashcards.length} - Padronanza {card.mastery}/5
                </span>
              </div>
              <p className="py-10 text-center text-xl font-semibold leading-8">
                {isFlipped ? card.back : card.front}
              </p>
              <p className="text-center text-sm text-muted-foreground">Tocca per girare la carta</p>
          </button>
          <div className="grid grid-cols-2 gap-3">
            <Button variant="outline" onClick={() => void review(false)} className="rounded-full bg-white/72">
              Da ripassare
            </Button>
            <Button onClick={() => void review(true)} className="rounded-full bg-[#7c5cff] hover:bg-[#6f52ef]">La so</Button>
          </div>
          <Button variant="ghost" onClick={() => setIsFlipped(false)} className="rounded-full">
            <RotateCcw className="h-4 w-4" />
            Torna al fronte
          </Button>
        </>
      )}
    </div>
  );
}
