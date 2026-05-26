"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  BellOff,
  Check,
  Coffee,
  Moon,
  Pause,
  Play,
  Shield,
  Sparkles,
  Square,
  Wind,
} from "lucide-react";
import { AvatarStage } from "@/components/avatar/avatar-stage";
import { PremiumPanel } from "@/components/premium/premium-panel";
import { Button } from "@/components/ui/button";
import { useAvatarStore } from "@/features/avatar";

const DEFAULT_SESSION_SECONDS = 25 * 60;
const SESSION_OPTIONS = [
  { label: "15 min", seconds: 15 * 60 },
  { label: "25 min", seconds: 25 * 60 },
  { label: "45 min", seconds: 45 * 60 },
];
const BREATHING_STEPS = ["Inspira", "Trattieni", "Espira", "Riposa"];
const ROOM_MOODS = [
  { label: "Dusk desk", detail: "calmo" },
  { label: "Rain light", detail: "morbido" },
  { label: "Library glow", detail: "quieto" },
];
const FOCUS_CHECKLIST = ["Notifiche da silenziare", "Tab social da chiudere", "Materiali pronti"];

interface FocusRoomProps {
  avatarStyle?: string | null;
  avatarOutfit?: string | null;
  avatarAccessory?: string | null;
  avatarRoom?: string | null;
  avatarPalette?: string | null;
}

export function FocusRoom({
  avatarStyle,
  avatarOutfit,
  avatarAccessory,
  avatarRoom,
  avatarPalette,
}: FocusRoomProps) {
  const [sessionSeconds, setSessionSeconds] = useState(DEFAULT_SESSION_SECONDS);
  const [remaining, setRemaining] = useState(DEFAULT_SESSION_SECONDS);
  const [running, setRunning] = useState(false);
  const [moodEnabled, setMoodEnabled] = useState(true);
  const [selectedMood, setSelectedMood] = useState(ROOM_MOODS[0].label);
  const [checklistReady, setChecklistReady] = useState(false);
  const [startedAt, setStartedAt] = useState<string | null>(null);
  const [savedSessionId, setSavedSessionId] = useState<string | null>(null);
  const [saveError, setSaveError] = useState<string | null>(null);
  const { state: avatarState, send } = useAvatarStore();

  const saveFocusSession = useCallback(async () => {
    if (savedSessionId) {
      return;
    }

    setSaveError(null);

    try {
      const response = await fetch("/api/focus/complete", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          durationSeconds: sessionSeconds,
          startedAt,
        }),
      });
      const payload = (await response.json().catch(() => null)) as { sessionId?: string; error?: string } | null;

      if (!response.ok || !payload?.sessionId) {
        throw new Error(payload?.error ?? "Non riesco a salvare la sessione focus.");
      }

      setSavedSessionId(payload.sessionId);
    } catch (error) {
      setSaveError(error instanceof Error ? error.message : "Non riesco a salvare la sessione focus.");
    }
  }, [savedSessionId, sessionSeconds, startedAt]);

  useEffect(() => {
    if (!running) {
      return;
    }

    const id = window.setInterval(() => {
      setRemaining((current) => {
        const next = Math.max(0, current - 1);
        if (next === 0) {
          setRunning(false);
          send({ type: "ANSWER_CORRECT" });
          void saveFocusSession();
        }
        return next;
      });
    }, 1000);

    return () => window.clearInterval(id);
  }, [running, saveFocusSession, send]);

  const elapsed = sessionSeconds - remaining;
  const progress = useMemo(() => (elapsed / sessionSeconds) * 100, [elapsed, sessionSeconds]);
  const breathingStep = useMemo(
    () => BREATHING_STEPS[Math.floor(elapsed / 4) % BREATHING_STEPS.length],
    [elapsed],
  );
  const minutes = Math.floor(remaining / 60).toString().padStart(2, "0");
  const seconds = (remaining % 60).toString().padStart(2, "0");
  const isComplete = remaining === 0;

  const handleSessionLengthChange = (secondsValue: number) => {
    setSessionSeconds(secondsValue);
    setRemaining(secondsValue);
    setRunning(false);
    setStartedAt(null);
    setSavedSessionId(null);
    setSaveError(null);
  };

  const handleTimerToggle = () => {
    if (isComplete) {
      setRemaining(sessionSeconds);
      setRunning(true);
      setStartedAt(new Date().toISOString());
      setSavedSessionId(null);
      setSaveError(null);
      send({ type: "FOCUS_STARTED" });
      return;
    }

    const nextRunning = !running;
    setRunning(nextRunning);

    if (nextRunning && !startedAt) {
      setStartedAt(new Date().toISOString());
    }

    send(nextRunning ? { type: "FOCUS_STARTED" } : { type: "FOCUS_IDLE" });
  };

  return (
    <section className="relative min-h-[calc(100vh-7rem)] overflow-hidden rounded-[1.55rem] bg-[#f7efe8] text-[#211b18] shadow-[0_28px_80px_rgba(77,61,47,0.16)]">
      <motion.div
        className="absolute inset-0 bg-[radial-gradient(circle_at_48%_18%,rgba(255,255,255,0.88),transparent_28%),radial-gradient(circle_at_72%_34%,rgba(201,184,255,0.48),transparent_26%),radial-gradient(circle_at_18%_76%,rgba(255,208,171,0.55),transparent_30%),linear-gradient(135deg,#fbf4ee_0%,#efe1d7_52%,#e7dcff_100%)]"
        animate={{ opacity: [0.94, 1, 0.94] }}
        transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
      />
      <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.18)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.16)_1px,transparent_1px)] bg-[size:4rem_4rem] opacity-30" />
      <motion.div
        className="absolute left-[12%] top-[22%] h-24 w-24 rounded-full bg-white/70 blur-2xl"
        animate={{ y: [0, -18, 0], opacity: [0.3, 0.62, 0.3] }}
        transition={{ duration: 7, repeat: Infinity, ease: "easeInOut" }}
      />
      <motion.div
        className="absolute bottom-[12%] right-[10%] h-40 w-40 rounded-full bg-[#c9b8ff]/50 blur-3xl"
        animate={{ scale: [0.92, 1.08, 0.92], opacity: [0.36, 0.58, 0.36] }}
        transition={{ duration: 9, repeat: Infinity, ease: "easeInOut" }}
      />

      <div className="relative z-10 grid min-h-[calc(100vh-7rem)] gap-5 p-4 lg:grid-cols-[21rem_minmax(0,1fr)_21rem] lg:p-6">
        <aside className="space-y-4">
          <PremiumPanel className="p-5">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-sm text-[#7b6f68]">Deep Focus</p>
                <h1 className="mt-1 text-2xl font-semibold tracking-normal">Pomodoro Room</h1>
              </div>
              <span className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-[#eee3ff] text-[#6b55e7] shadow-sm">
                <Moon className="h-5 w-5" />
              </span>
            </div>

            <div className="mt-6 rounded-[1.1rem] border border-white/58 bg-[#211b18]/88 p-5 text-white shadow-[0_22px_58px_rgba(45,35,28,0.22)]">
              <div className="flex items-center justify-between text-sm text-white/68">
                <span>Focus timer</span>
                <span>{Math.round(progress)}%</span>
              </div>
              <p className="mt-3 text-6xl font-semibold tracking-normal tabular-nums">
                {minutes}:{seconds}
              </p>
              <div className="mt-5 h-2 overflow-hidden rounded-full bg-white/18">
                <motion.div
                  className="h-full rounded-full bg-[#c9b8ff]"
                  style={{ width: `${progress}%` }}
                  transition={{ duration: 0.4, ease: "easeOut" }}
                />
              </div>
              <div className="mt-4 grid grid-cols-3 gap-2">
                {SESSION_OPTIONS.map((option) => (
                  <button
                    key={option.label}
                    type="button"
                    onClick={() => handleSessionLengthChange(option.seconds)}
                    disabled={running}
                    aria-pressed={sessionSeconds === option.seconds}
                    className={`rounded-full px-3 py-2 text-xs font-semibold transition ${
                      sessionSeconds === option.seconds
                        ? "bg-white text-[#211b18]"
                        : "bg-white/14 text-white/72 hover:bg-white/20"
                    } ${running ? "cursor-not-allowed opacity-55" : ""}`}
                  >
                    {option.label}
                  </button>
                ))}
              </div>
              <div className="mt-5 flex flex-wrap gap-2">
                <Button
                  size="sm"
                  className="rounded-full bg-[#7c5cff] hover:bg-[#6f52ef]"
                  onClick={handleTimerToggle}
                >
                  {running ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
                  {running ? "Pausa" : isComplete ? "Riavvia" : "Avvia"}
                </Button>
                <Button asChild size="sm" variant="secondary" className="rounded-full bg-white/16 text-white hover:bg-white/24">
                  <Link href="/dashboard">
                    <Square className="h-4 w-4" />
                    Termina
                  </Link>
                </Button>
              </div>
            </div>

              <div className="mt-4 rounded-[1.1rem] bg-white/58 p-4 shadow-sm">
              <div className="flex items-center gap-3">
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-[#e5f8ed] text-[#158b59]">
                  <Coffee className="h-5 w-5" />
                </span>
                <div>
                  <p className="text-sm font-medium">Materiale focus</p>
                  <p className="text-xs text-[#7b6f68]">Nessun documento collegato</p>
                </div>
              </div>
              </div>
              {savedSessionId ? (
                <div className="mt-3 rounded-[1rem] bg-[#e5f8ed] px-4 py-3 text-sm font-medium text-[#158b59]">
                  Sessione focus salvata nei progressi.
                </div>
              ) : null}
              {saveError ? (
                <div className="mt-3 rounded-[1rem] border border-[#f0c9b4] bg-[#fff4ec] px-4 py-3 text-sm text-[#9a4c1f]">
                  {saveError}
                </div>
              ) : null}
          </PremiumPanel>

          <PremiumPanel className="p-5">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-sm text-[#7b6f68]">Room mood</p>
                <h2 className="text-lg font-semibold tracking-normal">Ambiente visivo</h2>
              </div>
              <button
                type="button"
                onClick={() => setMoodEnabled((value) => !value)}
                className={`inline-flex h-10 w-16 items-center rounded-full p-1 transition ${
                  moodEnabled ? "bg-[#7c5cff]" : "bg-[#ded2c8]"
                }`}
                aria-pressed={moodEnabled}
                aria-label="Attiva o disattiva mood visivo"
              >
                <span
                  className={`inline-flex h-8 w-8 items-center justify-center rounded-full bg-white shadow-sm transition ${
                    moodEnabled ? "translate-x-6 text-[#7c5cff]" : "translate-x-0 text-[#7b6f68]"
                  }`}
                >
                  <Sparkles className="h-4 w-4" />
                </span>
              </button>
            </div>
            <div className="mt-4 space-y-2">
              {ROOM_MOODS.map((mood) => (
                <button
                  key={mood.label}
                  type="button"
                  onClick={() => setSelectedMood(mood.label)}
                  aria-pressed={selectedMood === mood.label}
                  className={`flex h-12 w-full items-center justify-between rounded-[0.95rem] px-4 text-left text-sm transition ${
                    selectedMood === mood.label && moodEnabled
                      ? "bg-[#eee3ff] text-[#4e3ec5]"
                      : "bg-white/58 text-[#4b4039] hover:bg-white/78"
                  }`}
                >
                  <span className="flex items-center gap-3">
                    <Sparkles className="h-4 w-4" />
                    {mood.label}
                  </span>
                  <span className="text-xs opacity-70">{mood.detail}</span>
                </button>
              ))}
            </div>
          </PremiumPanel>
        </aside>

        <main className="flex min-h-[32rem] items-center">
          <div className="relative w-full">
            <motion.div
              className="absolute left-1/2 top-1/2 h-[24rem] w-[24rem] -translate-x-1/2 -translate-y-1/2 rounded-full border border-white/55 bg-white/20 shadow-[0_0_120px_rgba(124,92,255,0.18)] backdrop-blur-sm md:h-[34rem] md:w-[34rem]"
              animate={{ scale: [0.98, 1.03, 0.98], opacity: [0.58, 0.82, 0.58] }}
              transition={{ duration: 5.5, repeat: Infinity, ease: "easeInOut" }}
            />
            <div className="relative mx-auto max-w-[38rem]">
              <AvatarStage
                avatarStyle={avatarStyle ?? avatarState.personaKey}
                avatarOutfit={avatarOutfit}
                avatarAccessory={avatarAccessory}
                avatarRoom={avatarRoom}
                avatarPalette={avatarPalette}
                mode="full"
                className="min-h-[31rem] border border-white/50 bg-white/18 shadow-[0_32px_90px_rgba(77,61,47,0.16)] md:min-h-[37rem]"
                emotionOverride={avatarState.emotion}
                interactive={false}
              />
            </div>
            <motion.div
              className="absolute bottom-6 left-1/2 flex -translate-x-1/2 items-center gap-2 rounded-full border border-white/58 bg-white/72 px-4 py-2 text-sm font-medium text-[#3c332d] shadow-[0_18px_44px_rgba(75,57,42,0.14)] backdrop-blur-xl"
              animate={{ y: [0, -5, 0] }}
              transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
            >
              <Sparkles className="h-4 w-4 text-[#7c5cff]" />
              {running ? "Buddy mantiene il ritmo" : isComplete ? "Sessione completata" : "Buddy aspetta il tuo via"}
            </motion.div>
          </div>
        </main>

        <aside className="space-y-4">
          <PremiumPanel className="p-5">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-[#7b6f68]">Breathing</p>
                <h2 className="text-lg font-semibold tracking-normal">{breathingStep}</h2>
              </div>
              <Wind className="h-5 w-5 text-[#7c5cff]" />
            </div>
            <div className="mt-5 grid place-items-center py-4">
              <motion.div
                className="grid h-40 w-40 place-items-center rounded-full border border-white/70 bg-[#eee3ff]/78 shadow-[0_24px_70px_rgba(124,92,255,0.22)]"
                animate={{ scale: breathingStep === "Inspira" ? 1.08 : breathingStep === "Espira" ? 0.86 : 0.98 }}
                transition={{ duration: 3.6, repeat: Infinity, repeatType: "mirror", ease: "easeInOut" }}
              >
                <div className="grid h-24 w-24 place-items-center rounded-full bg-white/78 text-center shadow-inner">
                  <span className="text-sm font-semibold text-[#6b55e7]">{breathingStep}</span>
                </div>
              </motion.div>
            </div>
            <div className="grid grid-cols-4 gap-2">
              {BREATHING_STEPS.map((step) => (
                <span
                  key={step}
                  className={`h-2 rounded-full ${step === breathingStep ? "bg-[#7c5cff]" : "bg-[#ded2c8]"}`}
                  aria-label={step}
                />
              ))}
            </div>
          </PremiumPanel>

          <PremiumPanel className="p-5">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-sm text-[#7b6f68]">Focus checklist</p>
                <h2 className="text-lg font-semibold tracking-normal">Pronto a iniziare</h2>
              </div>
              <button
                type="button"
                onClick={() => setChecklistReady((value) => !value)}
                className={`inline-flex h-11 w-11 items-center justify-center rounded-full transition ${
                  checklistReady ? "bg-[#211b18] text-white" : "bg-white/62 text-[#7b6f68]"
                }`}
                aria-pressed={checklistReady}
                aria-label="Segna checklist focus come pronta"
              >
                <Shield className="h-5 w-5" />
              </button>
            </div>
            <div className="mt-4 space-y-2">
              {FOCUS_CHECKLIST.map((rule) => (
                <div key={rule} className="flex h-12 items-center justify-between rounded-[0.95rem] bg-white/58 px-4 text-sm">
                  <span className="flex items-center gap-3">
                    <BellOff className="h-4 w-4 text-[#7c5cff]" />
                    {rule}
                  </span>
                  <span
                    className={`inline-flex h-6 w-6 items-center justify-center rounded-full ${
                      checklistReady ? "bg-[#dff6e8] text-[#158b59]" : "bg-[#eadfd4] text-[#8a7b70]"
                    }`}
                  >
                    <Check className="h-3.5 w-3.5" />
                  </span>
                </div>
              ))}
            </div>
          </PremiumPanel>
        </aside>
      </div>
    </section>
  );
}
