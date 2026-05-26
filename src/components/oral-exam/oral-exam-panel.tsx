"use client";

import { useState } from "react";
import { Brain, CheckCircle2, Loader2, Mic, Send, ShieldCheck, Square } from "lucide-react";
import { AvatarStage } from "@/components/avatar/avatar-stage";
import { PremiumPanel } from "@/components/premium/premium-panel";
import { VoiceWave } from "@/components/premium/voice-wave";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { Json } from "@/types/database";

interface OralTurn {
  question: string;
  answer?: string;
  feedback?: string;
  score?: number;
  topic?: string;
  nextQuestion?: string;
  passed?: boolean;
}

export function OralExamPanel({
  materialId,
  avatarStyle = "senpai-calm",
  avatarOutfit,
  avatarAccessory,
  avatarRoom,
  avatarPalette,
  materialTitle = "il tuo materiale",
}: {
  materialId: string;
  avatarStyle?: string;
  avatarOutfit?: string | null;
  avatarAccessory?: string | null;
  avatarRoom?: string | null;
  avatarPalette?: string | null;
  materialTitle?: string;
}) {
  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState("");
  const [turns, setTurns] = useState<OralTurn[]>([]);
  const [averageScore, setAverageScore] = useState<number | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [recorder, setRecorder] = useState<MediaRecorder | null>(null);
  const [error, setError] = useState<string | null>(null);

  const startExam = async () => {
    setIsLoading(true);
    setError(null);

    try {
      const response = await fetch("/api/oral-exam/start", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ materialId }),
      });
      const payload = (await response.json()) as { question?: string; error?: string };

      if (!response.ok || !payload.question) {
        throw new Error(payload.error ?? "Could not start oral exam.");
      }

      setQuestion(payload.question);
      setTurns([]);
      setAverageScore(null);
    } catch (startError) {
      setError(startError instanceof Error ? startError.message : "Could not start oral exam.");
    } finally {
      setIsLoading(false);
    }
  };

  const submitAnswer = async () => {
    if (!question || !answer.trim()) {
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const response = await fetch("/api/oral-exam/answer", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          materialId,
          question,
          answer,
          previousTurns: turns as unknown as Json[],
        }),
      });
      const payload = (await response.json()) as {
        feedback?: string;
        score?: number;
        nextQuestion?: string;
        averageScore?: number;
        error?: string;
      };

      if (!response.ok || !payload.feedback || !payload.nextQuestion) {
        throw new Error(payload.error ?? "Could not evaluate answer.");
      }

      const nextTurn: OralTurn = {
        question,
        answer,
        feedback: payload.feedback,
        score: payload.score,
        nextQuestion: payload.nextQuestion,
      };
      setTurns((current) => [...current, nextTurn]);
      setQuestion(payload.nextQuestion);
      setAnswer("");
      setAverageScore(payload.averageScore ?? null);
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : "Could not evaluate answer.");
    } finally {
      setIsLoading(false);
    }
  };

  const toggleRecording = async () => {
    if (isRecording && recorder) {
      recorder.stop();
      setIsRecording(false);
      setRecorder(null);
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const chunks: BlobPart[] = [];
      const startedAt = Date.now();
      const nextRecorder = new MediaRecorder(stream, { mimeType: "audio/webm" });
      nextRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          chunks.push(event.data);
        }
      };
      nextRecorder.onstop = async () => {
        stream.getTracks().forEach((track) => track.stop());
        const formData = new FormData();
        formData.set("audio", new Blob(chunks, { type: "audio/webm" }), "oral-answer.webm");
        formData.set("durationSeconds", String(Math.ceil((Date.now() - startedAt) / 1000)));
        const response = await fetch("/api/voice/transcribe", { method: "POST", body: formData });
        const payload = (await response.json().catch(() => null)) as { text?: string; error?: string } | null;

        if (!response.ok) {
          setError(payload?.error ?? "Transcription failed.");
          return;
        }

        setAnswer(payload?.text ?? "");
      };
      nextRecorder.start();
      setRecorder(nextRecorder);
      setIsRecording(true);
    } catch {
      setError("Microphone permission was denied. You can still type your answer.");
    }
  };

  return (
    <div className="grid gap-5 2xl:grid-cols-[minmax(0,1fr)_23rem]">
      <PremiumPanel className="overflow-hidden">
        <div className="grid min-h-[39rem] lg:grid-cols-[minmax(0,1fr)_22rem]">
          <div className="relative p-6">
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_18%_8%,rgba(124,92,255,0.16),transparent_30%),radial-gradient(circle_at_80%_72%,rgba(84,201,139,0.13),transparent_34%)]" />
            <div className="relative">
              <div className="inline-flex items-center gap-2 rounded-full bg-white/68 px-4 py-2 text-sm shadow-sm backdrop-blur">
                <span className="h-2.5 w-2.5 rounded-full bg-[#54c98b]" />
                Simulazione orale
              </div>
              <h2 className="mt-5 max-w-2xl text-4xl font-semibold tracking-normal">
                Rispondi a voce. StudyBuddy ti ascolta e ti corregge come un esaminatore vero.
              </h2>
              <p className="mt-3 max-w-xl text-muted-foreground">
                Argomento: {materialTitle}. Mantieni il ritmo, spiega il ragionamento e lascia che il tuo compagno trovi i punti deboli.
              </p>
            </div>

            <div className="relative mt-8 space-y-5">
          {!question ? (
            <Button onClick={() => void startExam()} disabled={isLoading} className="h-14 rounded-full bg-[#7c5cff] px-7 hover:bg-[#6f52ef]">
              {isLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
              Inizia interrogazione
            </Button>
          ) : (
            <>
              <div className="rounded-[1.25rem] border border-white/70 bg-white/68 p-5 shadow-sm backdrop-blur">
                <p className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Brain className="h-4 w-4 text-[#7c5cff]" />
                  Domanda corrente
                </p>
                <p className="mt-3 text-2xl font-semibold leading-9">{question}</p>
                <div className="mt-4 rounded-[1rem] bg-[#f3ecff] px-4 py-2">
                  <VoiceWave bars={28} />
                </div>
              </div>
              <div className="flex gap-2">
                <Input value={answer} onChange={(event) => setAnswer(event.target.value)} placeholder="Rispondi a voce o scrivi qui..." className="h-14 rounded-full bg-white/72 px-5" />
                <Button type="button" variant={isRecording ? "destructive" : "outline"} size="icon" onClick={() => void toggleRecording()} className="h-14 w-14 rounded-full">
                  {isRecording ? <Square className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
                </Button>
                <Button type="button" size="icon" onClick={() => void submitAnswer()} disabled={isLoading || !answer.trim()} className="h-14 w-14 rounded-full bg-[#7c5cff] hover:bg-[#6f52ef]">
                  {isLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
                </Button>
              </div>
            </>
          )}
          {error ? (
            <p className="rounded-md border border-destructive/40 bg-destructive/10 px-3 py-2 text-sm text-destructive">
              {error}
            </p>
          ) : null}
          <div className="space-y-3">
            {turns.map((turn, index) => (
              <div key={`${turn.question}-${index}`} className="rounded-[1rem] border border-white/70 bg-white/58 p-4 text-sm shadow-sm backdrop-blur">
                <p className="font-medium">{turn.question}</p>
                <p className="mt-2 text-muted-foreground">{turn.feedback}</p>
                <p className="mt-2 font-semibold text-[#7c5cff]">Valutazione: {turn.score ?? 0}%</p>
              </div>
            ))}
          </div>
            </div>
          </div>
          <div className="border-l border-white/55 bg-[#ead9ca]/72 p-5">
            <AvatarStage
              avatarStyle={avatarStyle}
              avatarOutfit={avatarOutfit}
              avatarAccessory={avatarAccessory}
              avatarRoom={avatarRoom}
              avatarPalette={avatarPalette}
              mode="full"
              className="min-h-[28rem]"
              showChrome={false}
              avatarClassName="h-full max-w-none"
              imageClassName="object-cover object-top"
            />
          </div>
        </div>
      </PremiumPanel>

      <PremiumPanel className="p-5">
        <div className="flex items-center gap-2 text-xl font-semibold">
          <ShieldCheck className="h-5 w-5 text-[#7c5cff]" />
          Prontezza esame
        </div>
        <div className="mt-5 space-y-4 text-sm text-muted-foreground">
          <div className="rounded-[1rem] bg-white/68 p-4">
            <p>Media risposte</p>
            <p className="mt-2 text-4xl font-semibold text-foreground">{averageScore ?? 0}%</p>
          </div>
          <div className="rounded-[1rem] bg-white/68 p-4">
            <p className="flex items-start gap-2">
              <CheckCircle2 className="mt-0.5 h-4 w-4 text-[#54c98b]" />
              {averageScore !== null && averageScore >= 70
                ? "Progressione sbloccata. StudyBuddy vede che stai reggendo la pressione."
                : "Arriva al 70% per sbloccare la progressione. Rispondi con calma e struttura."}
            </p>
          </div>
        </div>
      </PremiumPanel>
    </div>
  );
}
