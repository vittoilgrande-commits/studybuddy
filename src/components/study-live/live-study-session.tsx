"use client";

import Link from "next/link";
import { useCallback, useState } from "react";
import { motion } from "framer-motion";
import {
  Camera,
  Captions,
  CheckCircle2,
  Clock3,
  FileText,
  Keyboard,
  Maximize2,
  Mic,
  MoreHorizontal,
  PhoneOff,
  Sparkles,
  StickyNote,
  Volume2,
} from "lucide-react";
import { AvatarStage } from "@/components/avatar/avatar-stage";
import { PremiumPanel } from "@/components/premium/premium-panel";
import { Button } from "@/components/ui/button";
import { useAvatarStore } from "@/features/avatar";
import { cn } from "@/lib/utils";

const sessionReadiness = [
  { label: "Materiale", value: "Da scegliere" },
  { label: "Obiettivo", value: "Non impostato" },
  { label: "Output", value: "Note salvabili" },
];

export function LiveStudySession({
  avatarStyle,
  avatarName,
  avatarOutfit,
  avatarAccessory,
  avatarRoom,
  avatarPalette,
}: {
  avatarStyle: string;
  avatarName: string;
  avatarOutfit?: string | null;
  avatarAccessory?: string | null;
  avatarRoom?: string | null;
  avatarPalette?: string | null;
}) {
  const [micActive, setMicActive] = useState(false);
  const [cameraActive, setCameraActive] = useState(false);
  const [subtitlesActive, setSubtitlesActive] = useState(true);
  const [notesOpen, setNotesOpen] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);
  const [feedback, setFeedback] = useState("Scegli un materiale o avvia il ripasso libero.");
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [noteDraft, setNoteDraft] = useState("");
  const [savedNotes, setSavedNotes] = useState<Array<{ id: string; content: string; created_at: string }>>([]);
  const [sessionError, setSessionError] = useState<string | null>(null);
  const { state: avatarState, send } = useAvatarStore();

  const ensureLiveSession = useCallback(async () => {
    if (sessionId) {
      return sessionId;
    }

    const response = await fetch("/api/study-live/session", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "start" }),
    });
    const payload = (await response.json().catch(() => null)) as { sessionId?: string; error?: string } | null;

    if (!response.ok || !payload?.sessionId) {
      throw new Error(payload?.error ?? "Non riesco ad avviare la sessione live.");
    }

    setSessionId(payload.sessionId);
    return payload.sessionId;
  }, [sessionId]);

  const saveLiveNote = async () => {
    const content = noteDraft.trim();

    if (!content) {
      return;
    }

    setSessionError(null);

    try {
      const activeSessionId = await ensureLiveSession();
      const response = await fetch("/api/study-live/session", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "note", sessionId: activeSessionId, content }),
      });
      const payload = (await response.json().catch(() => null)) as { note?: { id: string; content: string; created_at: string }; error?: string } | null;

      if (!response.ok || !payload?.note) {
        throw new Error(payload?.error ?? "Non riesco a salvare la nota.");
      }

      setSavedNotes((current) => [payload.note as { id: string; content: string; created_at: string }, ...current]);
      setNoteDraft("");
      setFeedback("Nota salvata nella sessione live.");
    } catch (error) {
      setSessionError(error instanceof Error ? error.message : "Non riesco a salvare la nota.");
    }
  };

  const endLiveSession = async () => {
    try {
      if (sessionId) {
        await fetch("/api/study-live/session", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ action: "end", sessionId }),
        });
      }
    } finally {
      window.location.href = "/dashboard";
    }
  };

  async function toggleDevice(kind: "audio" | "video") {
    const supported = typeof navigator !== "undefined" && Boolean(navigator.mediaDevices?.getUserMedia);

    if (!supported) {
      setFeedback("Permessi dispositivo non disponibili in questo browser.");
      return;
    }

    try {
      await ensureLiveSession();
      const stream = await navigator.mediaDevices.getUserMedia(kind === "audio" ? { audio: true } : { video: true });
      stream.getTracks().forEach((track) => track.stop());
      if (kind === "audio") {
        const nextActive = !micActive;
        setMicActive(nextActive);
        send(nextActive ? { type: "VOICE_CONNECTED" } : { type: "VOICE_DISCONNECTED" });
        setFeedback(nextActive ? "Microfono pronto. StudyBuddy ti sta ascoltando." : "Microfono in pausa.");
      } else {
        setCameraActive((value) => !value);
        setFeedback(cameraActive ? "Camera in pausa." : "Camera autorizzata per sessioni future.");
      }
    } catch {
      if (kind === "audio") {
        send({ type: "VOICE_DISCONNECTED" });
      }
      setFeedback(kind === "audio" ? "Microfono negato. Puoi continuare scrivendo o usando i materiali." : "Camera negata. La sessione resta utilizzabile.");
    }
  }

  return (
    <section className="relative min-h-[calc(100vh-7rem)] overflow-hidden rounded-[1.55rem] bg-[#f4eee8] text-[#2f2924] shadow-[0_28px_80px_rgba(77,61,47,0.16)]">
      <AmbientBackdrop />

      <div className="relative grid min-h-[calc(100vh-7rem)] grid-cols-1 xl:grid-cols-[minmax(0,1fr)_22rem]">
        <main className="relative flex min-h-[42rem] flex-col p-3 sm:p-5 lg:p-6">
          <TopCallBar />

          <div className="relative mt-4 flex min-h-[34rem] flex-1 overflow-hidden rounded-[1.35rem] border border-white/55 bg-[#dfcfc1]/70 shadow-[0_28px_80px_rgba(75,57,42,0.18)] backdrop-blur">
            <motion.div
              className="absolute inset-0"
              initial={{ scale: 1.03, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 0.7, ease: "easeOut" }}
            >
            <AvatarStage
                avatarStyle={avatarStyle}
                avatarOutfit={avatarOutfit}
                avatarAccessory={avatarAccessory}
                avatarRoom={avatarRoom}
                avatarPalette={avatarPalette}
                mode="full"
                className="h-full min-h-full rounded-[1.35rem] border-0 bg-transparent"
                emotionOverride={avatarState.emotion}
                interactive={false}
              />
            </motion.div>

            <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,rgba(47,41,36,0.16)_0%,rgba(47,41,36,0)_24%,rgba(47,41,36,0.30)_100%)]" />

            <motion.div
              className="absolute left-4 top-4 flex flex-wrap items-center gap-2 sm:left-6 sm:top-6"
              initial={{ y: -10, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.15, duration: 0.45 }}
            >
              <StatusPill />
              <div className="rounded-full border border-white/55 bg-white/62 px-3 py-2 text-xs font-medium shadow-sm backdrop-blur-xl">
                Modalita&apos; studio
              </div>
            </motion.div>

            <motion.div
              className="absolute bottom-24 left-4 right-4 sm:bottom-28 sm:left-6 sm:right-auto sm:w-[24rem]"
              initial={{ y: 18, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.25, duration: 0.5 }}
            >
              <PremiumPanel className="p-4">
                <div className="flex items-center gap-3">
                  <div className="flex h-11 w-11 items-center justify-center rounded-[1rem] bg-[#eee3ff] text-[#6f52ef]">
                    <Sparkles className="h-5 w-5" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs font-medium uppercase tracking-[0.16em] text-[#7c5cff]">{avatarName} e&apos; pronto</p>
                  <p className="truncate text-sm font-medium">{feedback}</p>
                </div>
              </div>
                <div className="mt-3 rounded-[1rem] bg-white/62 px-3 py-2 text-sm text-[#6f6258]">
                  Nessun intervento registrato in questa sessione.
                </div>
              </PremiumPanel>
            </motion.div>

            <motion.div
              className="absolute right-4 top-4 hidden w-56 sm:right-6 sm:top-6 md:block"
              initial={{ x: 16, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              transition={{ delay: 0.25, duration: 0.45 }}
            >
              <PremiumPanel className="p-3">
                <div className="flex items-start gap-3 rounded-[1rem] bg-white/62 p-3">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[0.9rem] bg-[#eee3ff] text-[#6f52ef]">
                    <FileText className="h-5 w-5" />
                  </span>
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#7c5cff]">Materiale</p>
                    <p className="mt-1 text-sm font-medium text-[#3c332d]">Nessun documento collegato</p>
                  </div>
                </div>
              </PremiumPanel>
            </motion.div>

            {notesOpen ? (
              <motion.div
                className="absolute bottom-28 right-4 z-20 w-[min(24rem,calc(100%-2rem))] rounded-[1.15rem] border border-white/60 bg-white/78 p-3 shadow-[0_22px_60px_rgba(64,43,29,0.18)] backdrop-blur-xl"
                initial={{ y: 12, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
              >
                <label className="text-xs font-semibold uppercase tracking-[0.14em] text-[#7c5cff]">Note rapide</label>
                <textarea
                  value={noteDraft}
                  onChange={(event) => setNoteDraft(event.target.value)}
                  className="mt-2 min-h-24 w-full resize-none rounded-[0.9rem] border border-white/70 bg-white/70 p-3 text-sm outline-none focus:ring-2 focus:ring-[#7c5cff]/30"
                  placeholder="Scrivi cosa vuoi ricordare da questa sessione..."
                />
                <Button
                  type="button"
                  onClick={() => void saveLiveNote()}
                  disabled={!noteDraft.trim()}
                  className="mt-3 h-10 w-full rounded-full bg-[#7c5cff] hover:bg-[#6f52ef]"
                >
                  Salva nota live
                </Button>
                {sessionError ? <p className="mt-2 text-xs text-[#b93e2f]">{sessionError}</p> : null}
              </motion.div>
            ) : null}

            {moreOpen ? (
              <motion.div
                className="absolute bottom-28 left-4 z-20 grid w-[min(22rem,calc(100%-2rem))] gap-2 rounded-[1.15rem] border border-white/60 bg-white/78 p-3 text-sm shadow-[0_22px_60px_rgba(64,43,29,0.18)] backdrop-blur-xl"
                initial={{ y: 12, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
              >
                <Link className="rounded-[0.9rem] bg-white/70 px-3 py-2 hover:bg-white" href="/dashboard/materials">
                  Apri materiali
                </Link>
                <Link className="rounded-[0.9rem] bg-white/70 px-3 py-2 hover:bg-white" href="/dashboard/focus">
                  Passa a Focus Room
                </Link>
                <Link className="rounded-[0.9rem] bg-white/70 px-3 py-2 hover:bg-white" href="/dashboard/avatar">
                  Cambia personalita
                </Link>
              </motion.div>
            ) : null}

            <CallControls
              micActive={micActive}
              cameraActive={cameraActive}
              subtitlesActive={subtitlesActive}
              notesOpen={notesOpen}
              moreOpen={moreOpen}
              onMic={() => void toggleDevice("audio")}
              onCamera={() => void toggleDevice("video")}
              onSubtitles={() => {
                void ensureLiveSession().catch((error) => setSessionError(error instanceof Error ? error.message : "Non riesco ad avviare la sessione."));
                setSubtitlesActive((value) => !value);
                send(subtitlesActive ? { type: "AI_THINKING" } : { type: "AI_SPEAKING" });
                setFeedback(subtitlesActive ? "Sottotitoli nascosti." : "Sottotitoli pronti per la trascrizione live.");
              }}
              onNotes={() => setNotesOpen((value) => !value)}
              onMore={() => setMoreOpen((value) => !value)}
              onEnd={() => void endLiveSession()}
            />
          </div>
        </main>

        <SessionRail subtitlesActive={subtitlesActive} feedback={feedback} sessionId={sessionId} savedNotes={savedNotes} sessionError={sessionError} />
      </div>
    </section>
  );
}

function AmbientBackdrop() {
  return (
    <div aria-hidden="true" className="absolute inset-0">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_18%_20%,rgba(255,255,255,0.86),transparent_28%),radial-gradient(circle_at_78%_16%,rgba(238,227,255,0.78),transparent_26%),linear-gradient(135deg,#f7f0e9_0%,#ead9cc_52%,#ddd1f5_100%)]" />
      <div className="absolute inset-x-0 bottom-0 h-1/2 bg-[linear-gradient(180deg,transparent,rgba(114,86,58,0.10))]" />
    </div>
  );
}

function TopCallBar() {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div>
        <p className="text-sm text-[#766a60]">Sessione live</p>
        <h1 className="text-2xl font-semibold tracking-normal sm:text-3xl">Studio con il tuo compagno</h1>
      </div>
      <div className="flex items-center gap-2">
        <Button asChild variant="secondary" size="icon" className="h-11 w-11 rounded-full bg-white/70 shadow-sm backdrop-blur">
          <Link href="/dashboard/avatar" aria-label="Espandi avatar">
            <Maximize2 className="h-4 w-4" />
          </Link>
        </Button>
        <Button asChild variant="secondary" className="h-11 rounded-full bg-white/70 px-4 shadow-sm backdrop-blur">
          <Link href="/dashboard">Home</Link>
        </Button>
      </div>
    </div>
  );
}

function StatusPill() {
  return (
    <div className="inline-flex items-center gap-2 rounded-full border border-white/60 bg-white/68 px-3 py-2 text-xs font-semibold shadow-sm backdrop-blur-xl">
      <span className="relative flex h-2.5 w-2.5">
        <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#49cf82] opacity-65" />
        <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-[#49cf82]" />
      </span>
      Pronto
    </div>
  );
}

function CallControls({
  micActive,
  cameraActive,
  subtitlesActive,
  notesOpen,
  moreOpen,
  onMic,
  onCamera,
  onSubtitles,
  onNotes,
  onMore,
  onEnd,
}: {
  micActive: boolean;
  cameraActive: boolean;
  subtitlesActive: boolean;
  notesOpen: boolean;
  moreOpen: boolean;
  onMic: () => void;
  onCamera: () => void;
  onSubtitles: () => void;
  onNotes: () => void;
  onMore: () => void;
  onEnd: () => void;
}) {
  return (
    <PremiumPanel className="absolute bottom-4 left-4 right-4 p-3 sm:bottom-5 sm:left-1/2 sm:right-auto sm:w-[31rem] sm:-translate-x-1/2">
      <div className="grid grid-cols-6 items-center gap-2 text-center text-[0.68rem] font-medium text-[#5b5149] sm:text-xs">
        <ControlButton icon={Mic} label="Mic" active={micActive} onClick={onMic} />
        <ControlButton icon={Camera} label="Camera" active={cameraActive} onClick={onCamera} />
        <ControlButton icon={Captions} label="Sottotitoli" active={subtitlesActive} onClick={onSubtitles} />
        <Button
          type="button"
          onClick={onEnd}
          className="mx-auto h-12 w-12 rounded-full bg-[#f04d3e] p-0 text-white shadow-[0_12px_30px_rgba(240,77,62,0.28)] hover:bg-[#dc3c31] sm:h-14 sm:w-14"
          aria-label="Termina sessione"
        >
          <PhoneOff className="h-5 w-5 sm:h-6 sm:w-6" />
        </Button>
        <ControlButton icon={StickyNote} label="Note" active={notesOpen} onClick={onNotes} />
        <ControlButton icon={MoreHorizontal} label="Altro" active={moreOpen} onClick={onMore} />
      </div>
    </PremiumPanel>
  );
}

function ControlButton({
  icon: Icon,
  label,
  active = false,
  disabled = false,
  onClick,
}: {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  active?: boolean;
  disabled?: boolean;
  onClick?: () => void;
}) {
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onClick}
      title={disabled ? `${label} non attivo` : label}
      className={cn("group flex min-w-0 flex-col items-center gap-1.5", disabled && "cursor-not-allowed opacity-65")}
    >
      <span
        className={cn(
          "flex h-11 w-11 items-center justify-center rounded-full border border-white/70 bg-white/72 shadow-sm transition sm:h-12 sm:w-12",
          !disabled && "group-hover:-translate-y-0.5 group-hover:bg-white",
          active && "bg-[#eee3ff] text-[#6f52ef]",
          disabled && "bg-white/54 text-[#8a7b70]",
        )}
      >
        <Icon className="h-4 w-4 sm:h-5 sm:w-5" />
      </span>
      <span className="w-full truncate">{label}</span>
    </button>
  );
}

function SessionRail({
  subtitlesActive,
  feedback,
  sessionId,
  savedNotes,
  sessionError,
}: {
  subtitlesActive: boolean;
  feedback: string;
  sessionId: string | null;
  savedNotes: Array<{ id: string; content: string; created_at: string }>;
  sessionError: string | null;
}) {
  return (
    <aside className="border-t border-white/55 bg-white/34 p-4 backdrop-blur-xl xl:border-l xl:border-t-0 xl:p-5">
      <div className="grid gap-4 md:grid-cols-3 xl:grid-cols-1">
        <PremiumPanel className="p-4">
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="text-sm text-[#766a60]">Focus</p>
              <h2 className="text-xl font-semibold tracking-normal">Sessione guidata</h2>
            </div>
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#eee3ff] text-[#6f52ef]">
              <Keyboard className="h-5 w-5" />
            </div>
          </div>
          <div className="mt-4 space-y-2">
            {sessionReadiness.map((item) => (
              <div
                key={item.label}
                className="flex items-center justify-between gap-3 rounded-[1rem] bg-white/62 px-3 py-2 text-sm"
              >
                <span>{item.label}</span>
                <span className="text-right text-[#766a60]">{item.value}</span>
              </div>
            ))}
          </div>
          <div className="mt-3 rounded-[1rem] bg-white/62 px-3 py-2 text-sm">
            <span className="text-[#766a60]">Sessione DB: </span>
            <span className="font-medium">{sessionId ? "attiva" : "non ancora avviata"}</span>
          </div>
        </PremiumPanel>

        <PremiumPanel className="p-4">
          <div className="mb-3 flex items-center justify-between">
            <div>
              <p className="text-sm text-[#766a60]">Trascrizione</p>
              <h2 className="text-lg font-semibold tracking-normal">Ultimi scambi</h2>
            </div>
            <Volume2 className="h-5 w-5 text-[#7c5cff]" />
          </div>
          <div className="rounded-[1rem] bg-white/62 p-4 text-sm leading-6 text-[#6b5f56]">
            {subtitlesActive ? feedback : "Sottotitoli nascosti. Riattivali dai controlli della sessione."}
          </div>
        </PremiumPanel>

        <PremiumPanel className="p-4">
          <div className="mb-3 flex items-center justify-between">
            <div>
              <p className="text-sm text-[#766a60]">Appunti vivi</p>
              <h2 className="text-lg font-semibold tracking-normal">Da salvare</h2>
            </div>
            <Clock3 className="h-5 w-5 text-[#7c5cff]" />
          </div>
          <div className="flex gap-3 rounded-[1rem] bg-white/62 p-3 text-sm leading-6 text-[#6b5f56]">
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#49a86b]" />
            <span>
              {savedNotes.length > 0
                ? `${savedNotes.length} note salvate in questa sessione.`
                : "Apri Note e salva il primo appunto live."}
            </span>
          </div>
          {savedNotes.slice(0, 3).map((note) => (
            <div key={note.id} className="mt-2 rounded-[1rem] bg-white/62 p-3 text-sm leading-6 text-[#6b5f56]">
              {note.content.replace("[nota live] ", "")}
            </div>
          ))}
          {sessionError ? (
            <p className="mt-3 rounded-[1rem] bg-[#fff4ec] px-3 py-2 text-sm text-[#9a4c1f]">{sessionError}</p>
          ) : null}
        </PremiumPanel>
      </div>
    </aside>
  );
}
