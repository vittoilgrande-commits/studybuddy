"use client";

import { useMemo, useState } from "react";
import { CheckCircle2, Play, RotateCcw, XCircle } from "lucide-react";
import { PremiumPanel } from "@/components/premium/premium-panel";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

interface FocusSprintProps {
  weakTopics: string[];
}

const fallbackTopics = ["Definizioni", "Formule chiave", "Esempi", "Errori comuni"];

export function FocusSprint({ weakTopics }: FocusSprintProps) {
  const topics = useMemo(() => (weakTopics.length > 0 ? weakTopics : fallbackTopics), [weakTopics]);
  const [active, setActive] = useState(false);
  const [index, setIndex] = useState(0);
  const [score, setScore] = useState(0);

  const topic = topics[index % topics.length];

  function start() {
    setActive(true);
    setIndex(0);
    setScore(0);
  }

  function answer(knewIt: boolean) {
    setScore((current) => current + (knewIt ? 1 : 0));
    setIndex((current) => current + 1);
  }

  const finished = active && index >= Math.min(6, topics.length * 2);

  return (
    <PremiumPanel className="p-5">
      <div className="flex flex-row items-center justify-between gap-4">
        <h2 className="text-xl font-semibold">Focus Sprint</h2>
        <Badge className="rounded-full bg-white/72 px-3 py-1 text-muted-foreground">{score} corrette</Badge>
      </div>
      <div className="mt-5 space-y-5">
        {!active ? (
          <div className="space-y-4">
            <p className="text-sm leading-6 text-muted-foreground">
              Parti dai tuoi punti deboli con un richiamo rapido e guidato.
            </p>
            <Button onClick={start} className="rounded-full bg-[#7c5cff] hover:bg-[#6f52ef]">
              <Play className="h-4 w-4" />
              Inizia
            </Button>
          </div>
        ) : finished ? (
          <div className="space-y-4">
            <p className="text-2xl font-semibold">
              {score}/{Math.min(6, topics.length * 2)}
            </p>
            <p className="text-sm text-muted-foreground">Rivedi gli argomenti mancati, poi ripeti lo sprint.</p>
            <Button variant="outline" onClick={start} className="rounded-full">
              <RotateCcw className="h-4 w-4" />
              Riprova
            </Button>
          </div>
        ) : (
          <div className="space-y-5">
            <div className="rounded-[1rem] border border-white/70 bg-white/62 p-5">
              <p className="text-xs font-medium uppercase text-muted-foreground">Argomento da richiamare</p>
              <p className="mt-2 text-2xl font-semibold">{topic}</p>
            </div>
            <div className="grid gap-2 sm:grid-cols-2">
              <Button variant="outline" onClick={() => answer(false)} className="rounded-full">
                <XCircle className="h-4 w-4" />
                Non ancora
              </Button>
              <Button onClick={() => answer(true)} className="rounded-full bg-[#7c5cff] hover:bg-[#6f52ef]">
                <CheckCircle2 className="h-4 w-4" />
                Lo so
              </Button>
            </div>
          </div>
        )}
      </div>
    </PremiumPanel>
  );
}
