"use client";

import type { ReactNode } from "react";
import { useState } from "react";
import { Brain, CheckCircle2, CircleDot, Loader2, Sparkles, Timer, Trophy } from "lucide-react";
import { PremiumPanel } from "@/components/premium/premium-panel";
import { VoiceWave } from "@/components/premium/voice-wave";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { QuizQuestion } from "@/services/study-generation";

type QuizMode = "practice" | "exam";

export function QuizPanel({ materialId, materialTitle }: { materialId: string; materialTitle?: string }) {
  const [mode, setMode] = useState<QuizMode>("practice");
  const [questions, setQuestions] = useState<QuizQuestion[]>([]);
  const [quizToken, setQuizToken] = useState<string | null>(null);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [score, setScore] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  const generate = async () => {
    setIsLoading(true);
    setError(null);
    setScore(null);
    setQuizToken(null);
    setAnswers({});

    try {
      const response = await fetch("/api/quiz/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ materialId, mode }),
      });
      const payload = (await response.json()) as { questions?: QuizQuestion[]; quizToken?: string; error?: string };

      if (!response.ok || !payload.questions || !payload.quizToken) {
        throw new Error(payload.error ?? "Quiz generation failed.");
      }

      setQuestions(payload.questions);
      setQuizToken(payload.quizToken);
    } catch (generateError) {
      setError(generateError instanceof Error ? generateError.message : "Quiz generation failed.");
    } finally {
      setIsLoading(false);
    }
  };

  const submit = async () => {
    setError(null);
    setIsSaving(true);

    if (!quizToken) {
      setError("Quiz scaduto o non valido. Rigeneralo prima di salvare.");
      setIsSaving(false);
      return;
    }

    try {
      const response = await fetch("/api/quiz/attempts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          materialId,
          mode,
          quizToken,
          answers,
        }),
      });
      const payload = (await response.json().catch(() => null)) as { error?: string; score?: number } | null;

      if (!response.ok) {
        throw new Error(payload?.error ?? "Non riesco a salvare il tentativo.");
      }

      setScore(typeof payload?.score === "number" ? payload.score : 0);
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : "Non riesco a salvare il tentativo.");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="space-y-5">
      <PremiumPanel className="p-4">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <p className="text-sm text-muted-foreground">Sessione quiz</p>
            <h2 className="text-2xl font-semibold tracking-normal">Metti alla prova quello che hai appena studiato.</h2>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button
              variant={mode === "practice" ? "default" : "outline"}
              onClick={() => setMode("practice")}
              className={cn("h-11 rounded-full px-5", mode === "practice" && "bg-[#7c5cff] hover:bg-[#6f52ef]")}
            >
              Practice
            </Button>
            <Button
              variant={mode === "exam" ? "default" : "outline"}
              onClick={() => setMode("exam")}
              className={cn("h-11 rounded-full px-5", mode === "exam" && "bg-[#7c5cff] hover:bg-[#6f52ef]")}
            >
              <Timer className="h-4 w-4" />
              Esame
            </Button>
            <Button onClick={() => void generate()} disabled={isLoading} className="h-11 rounded-full bg-[#7c5cff] px-5 hover:bg-[#6f52ef]">
              {isLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
              Genera quiz
            </Button>
          </div>
        </div>
      </PremiumPanel>

      {error ? (
        <p className="rounded-[1rem] border border-destructive/40 bg-destructive/10 px-4 py-3 text-sm text-destructive">
          {error}
        </p>
      ) : null}

      {score !== null ? (
        <PremiumPanel className="flex flex-wrap items-center justify-between gap-4 p-5">
          <div className="flex items-center gap-3">
            <span className="flex h-12 w-12 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
              <CheckCircle2 className="h-5 w-5" />
            </span>
            <div>
              <p className="text-sm text-muted-foreground">Risultato salvabile</p>
              <p className="text-2xl font-semibold">{score}%</p>
            </div>
          </div>
          <Badge className="rounded-full bg-[#eee3ff] px-4 py-2 text-[#6b55e7]">
            {score >= 80 ? "Materiale forte" : "Da rinforzare"}
          </Badge>
        </PremiumPanel>
      ) : null}

      {questions.length === 0 && !isLoading ? (
        <PremiumPanel className="overflow-hidden p-0">
          <div className="grid gap-0 lg:grid-cols-[minmax(0,1fr)_18rem]">
            <div className="p-6">
              <div className="inline-flex items-center gap-2 rounded-full bg-white/72 px-4 py-2 text-sm shadow-sm">
                <Brain className="h-4 w-4 text-[#7c5cff]" />
                Pronto quando vuoi
              </div>
              <h3 className="mt-5 max-w-2xl text-3xl font-semibold tracking-normal">
                Genera un quiz dal contesto reale di {materialTitle ?? "questo materiale"}.
              </h3>
              <p className="mt-3 max-w-xl text-sm leading-6 text-[#6b6159]">
                Le domande vengono create dal materiale indicizzato. In modalita&apos; esame il risultato pesa di piu&apos; sulla mastery.
              </p>
            </div>
            <div className="flex flex-col justify-center gap-4 bg-[#efe5dc]/80 p-6">
              <MiniCheck icon={CircleDot}>Domande contestuali</MiniCheck>
              <MiniCheck icon={Timer}>Modalita&apos; esame</MiniCheck>
              <MiniCheck icon={Trophy}>XP e punti deboli</MiniCheck>
              <div className="rounded-[1rem] bg-white/62 px-4 py-3">
                <VoiceWave bars={22} className="justify-center" />
              </div>
            </div>
          </div>
        </PremiumPanel>
      ) : null}

      {questions.map((question, index) => (
        <PremiumPanel key={question.id} className="p-5">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
            <div>
              <p className="text-sm font-medium text-[#7c5cff]">Domanda {index + 1}</p>
              <h3 className="mt-2 text-xl font-semibold leading-7">{question.question}</h3>
            </div>
            <Badge className="w-fit rounded-full bg-[#f0e8ff] px-3 py-1 text-[#5b42c8]">{question.topic}</Badge>
          </div>
          <div className="mt-5 grid gap-3">
            {question.options.map((option, optionIndex) => {
              const selected = answers[question.id] === optionIndex;
              const isCorrect = score !== null && optionIndex === question.answerIndex;
              const isWrong = score !== null && selected && optionIndex !== question.answerIndex;

              return (
                <button
                  key={option}
                  className={cn(
                    "block w-full rounded-[1rem] border border-white/70 bg-white/60 px-4 py-3 text-left text-sm shadow-sm transition hover:-translate-y-0.5 hover:bg-white",
                    selected && "border-[#7c5cff] bg-[#eee8ff]",
                    isCorrect && "border-emerald-500 bg-emerald-50 text-emerald-900",
                    isWrong && "border-destructive bg-destructive/10 text-destructive",
                  )}
                  onClick={() => setAnswers((current) => ({ ...current, [question.id]: optionIndex }))}
                  disabled={score !== null}
                >
                  {option}
                </button>
              );
            })}
          </div>
          {score !== null ? <p className="mt-4 rounded-[1rem] bg-white/58 p-4 text-sm leading-6 text-muted-foreground">{question.explanation}</p> : null}
        </PremiumPanel>
      ))}

      {questions.length > 0 && score === null ? (
        <Button className="h-12 w-full rounded-full bg-[#7c5cff] hover:bg-[#6f52ef] sm:w-auto" onClick={() => void submit()} disabled={isSaving}>
          {isSaving ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
          {isSaving ? "Salvataggio..." : "Salva tentativo"}
        </Button>
      ) : null}
    </div>
  );
}

function MiniCheck({ icon: Icon, children }: { icon: React.ComponentType<{ className?: string }>; children: ReactNode }) {
  return (
    <div className="flex items-center gap-3 rounded-[1rem] bg-white/62 px-4 py-3 text-sm font-medium shadow-sm">
      <Icon className="h-4 w-4 text-[#7c5cff]" />
      {children}
    </div>
  );
}
