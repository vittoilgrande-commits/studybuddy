"use client";

import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import ReactMarkdown from "react-markdown";
import rehypeSanitize from "rehype-sanitize";
import remarkGfm from "remark-gfm";
import {
  BookOpen,
  BrainCircuit,
  Loader2,
  Mic,
  Send,
  ShieldCheck,
  Sparkles,
  Square,
  User,
  Volume2,
  WandSparkles,
} from "lucide-react";
import { AvatarStage } from "@/components/avatar/avatar-stage";
import { VoiceWave } from "@/components/premium/voice-wave";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { getPersona } from "@/lib/personas";
import { cn } from "@/lib/utils";
import type { MessageRole } from "@/types/database";

interface ChatMessage {
  id: string;
  role: MessageRole;
  content: string;
}

interface ChatPanelProps {
  materialId: string;
  materialTitle: string;
  materialStatus: string;
  initialSessionId: string | null;
  initialMessages: ChatMessage[];
  avatarName: string;
  avatarStyle: string;
  avatarOutfit?: string | null;
  avatarAccessory?: string | null;
  avatarRoom?: string | null;
  avatarPalette?: string | null;
  studyGoal: string | null;
}

const quickPrompts = [
  "Spiegami il concetto piu difficile in modo semplice",
  "Fammi 3 domande per verificare se ho capito",
  "Riassumi questa lezione in 5 punti",
  "Creami un piano di ripasso da 15 minuti",
];

export function ChatPanel({
  materialId,
  materialTitle,
  materialStatus,
  initialSessionId,
  initialMessages,
  avatarName,
  avatarStyle,
  avatarOutfit,
  avatarAccessory,
  avatarRoom,
  avatarPalette,
  studyGoal,
}: ChatPanelProps) {
  const [sessionId, setSessionId] = useState(initialSessionId);
  const [messages, setMessages] = useState<ChatMessage[]>(initialMessages);
  const [input, setInput] = useState("");
  const [isSending, setIsSending] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [isSpeakingId, setIsSpeakingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [recorder, setRecorder] = useState<MediaRecorder | null>(null);
  const initials = useMemo(() => avatarName.slice(0, 2).toUpperCase(), [avatarName]);
  const persona = getPersona(avatarStyle);
  const canChat = materialStatus === "ready";

  const sendMessage = async () => {
    const text = input.trim();

    if (!text || isSending || !canChat) {
      return;
    }

    setError(null);
    setInput("");
    setIsSending(true);
    const userMessage: ChatMessage = {
      id: crypto.randomUUID(),
      role: "user",
      content: text,
    };
    const assistantMessage: ChatMessage = {
      id: crypto.randomUUID(),
      role: "assistant",
      content: "",
    };
    setMessages((current) => [...current, userMessage, assistantMessage]);

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          materialId,
          sessionId,
          message: text,
        }),
      });

      if (!response.ok || !response.body) {
        const payload = (await response.json().catch(() => null)) as { error?: string } | null;
        throw new Error(payload?.error ?? "La chat non e' disponibile in questo momento.");
      }

      const nextSessionId = response.headers.get("x-studybuddy-session-id");
      if (nextSessionId) {
        setSessionId(nextSessionId);
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let fullText = "";

      for (;;) {
        const { done, value } = await reader.read();

        if (done) {
          break;
        }

        fullText += decoder.decode(value, { stream: true });
        setMessages((current) =>
          current.map((message) =>
            message.id === assistantMessage.id ? { ...message, content: fullText } : message,
          ),
        );
      }
    } catch (sendError) {
      setMessages((current) => current.filter((message) => message.id !== assistantMessage.id));
      setError(sendError instanceof Error ? sendError.message : "La chat non e' disponibile in questo momento.");
    } finally {
      setIsSending(false);
    }
  };

  const toggleRecording = async () => {
    if (isRecording && recorder) {
      recorder.stop();
      setIsRecording(false);
      setRecorder(null);
      return;
    }

    if (!navigator.mediaDevices?.getUserMedia) {
      setError("Registrazione microfono non disponibile in questo browser.");
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const chunks: BlobPart[] = [];
      const startedAt = Date.now();
      const mimeType = MediaRecorder.isTypeSupported("audio/webm") ? "audio/webm" : "";
      const nextRecorder = mimeType ? new MediaRecorder(stream, { mimeType }) : new MediaRecorder(stream);
      nextRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          chunks.push(event.data);
        }
      };
      nextRecorder.onstop = async () => {
        stream.getTracks().forEach((track) => track.stop());
        const audio = new Blob(chunks, { type: mimeType || "audio/webm" });
        const formData = new FormData();
        formData.set("audio", audio, "recording.webm");
        formData.set("durationSeconds", String(Math.ceil((Date.now() - startedAt) / 1000)));

        try {
          const response = await fetch("/api/voice/transcribe", {
            method: "POST",
            body: formData,
          });
          const payload = (await response.json().catch(() => null)) as { text?: string; error?: string } | null;

          if (!response.ok) {
            throw new Error(payload?.error ?? "Trascrizione non riuscita.");
          }

          setInput(payload?.text ?? "");
        } catch (recordingError) {
          setError(recordingError instanceof Error ? recordingError.message : "Trascrizione non riuscita.");
        }
      };
      nextRecorder.start();
      setRecorder(nextRecorder);
      setIsRecording(true);
      setError(null);
    } catch {
      setError("Permesso microfono negato. Puoi comunque scrivere la domanda.");
    }
  };

  const speak = async (message: ChatMessage) => {
    setIsSpeakingId(message.id);
    setError(null);

    try {
      const response = await fetch("/api/voice/speak", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ text: message.content }),
      });

      if (!response.ok) {
        const payload = (await response.json().catch(() => null)) as { error?: string } | null;
        throw new Error(payload?.error ?? "Voce non disponibile.");
      }

      const audio = new Audio(URL.createObjectURL(await response.blob()));
      await audio.play();
    } catch (speechError) {
      setError(
        speechError instanceof Error
          ? `${speechError.message} La chat resta utilizzabile senza audio.`
          : "Voce non disponibile. La chat resta utilizzabile senza audio.",
      );
    } finally {
      setIsSpeakingId(null);
    }
  };

  return (
    <section className="relative min-h-[calc(100vh-13rem)] overflow-hidden rounded-[1.55rem] bg-[#f7efe8] p-4 shadow-[0_28px_80px_rgba(77,61,47,0.12)] sm:p-5">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_18%_9%,rgba(255,255,255,0.94),transparent_28%),radial-gradient(circle_at_86%_14%,rgba(172,148,255,0.36),transparent_34%),linear-gradient(135deg,#fff8f0_0%,#ead7c8_58%,#eee8ff_100%)]" />
      <div className="relative grid min-h-[calc(100vh-15rem)] gap-5 xl:grid-cols-[minmax(0,1fr)_23rem]">
        <div className="flex min-h-[34rem] flex-col overflow-hidden rounded-[1.35rem] border border-white/55 bg-white/48 shadow-[0_24px_70px_rgba(80,58,42,0.12)] backdrop-blur-xl">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/55 px-4 py-4 sm:px-5">
            <div className="flex min-w-0 items-center gap-3">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#eee3ff] text-[#6b55e7]">
                <BookOpen className="h-5 w-5" />
              </span>
              <div className="min-w-0">
                <p className="truncate font-semibold">{materialTitle}</p>
                <p className="text-sm text-[#6a5d54]">
                  {canChat ? "Contesto pronto: risposte agganciate al materiale." : "Materiale ancora in preparazione."}
                </p>
              </div>
            </div>
            <div className="inline-flex items-center gap-2 rounded-full bg-white/70 px-3 py-2 text-sm shadow-sm">
              <span className={cn("h-2.5 w-2.5 rounded-full", canChat ? "bg-[#47cf80]" : "bg-[#f3a93f]")} />
              {canChat ? "Pronto" : "In preparazione"}
            </div>
          </div>

          <div className="flex-1 space-y-4 overflow-y-auto px-4 py-5 sm:px-5">
            {messages.length === 0 ? (
              <div className="grid h-full min-h-[24rem] place-items-center text-center">
                <motion.div
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.45 }}
                  className="max-w-2xl"
                >
                  <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-full bg-[#7c5cff] text-white shadow-[0_20px_55px_rgba(124,92,255,0.25)]">
                    <Sparkles className="h-7 w-7" />
                  </div>
                  <h2 className="text-2xl font-semibold tracking-normal">Inizia una sessione con {avatarName}.</h2>
                  <p className="mx-auto mt-3 max-w-lg text-sm leading-6 text-[#665a52]">
                    Fai una domanda, chiedi un esempio o trasforma il materiale in interrogazione. Il compagno risponde usando la memoria del file, non una chat generica.
                  </p>
                  <div className="mt-6 grid gap-2 sm:grid-cols-2">
                    {quickPrompts.map((prompt) => (
                      <button
                        key={prompt}
                        type="button"
                        onClick={() => setInput(prompt)}
                        disabled={!canChat}
                        className="rounded-[1rem] border border-white/60 bg-white/68 px-4 py-3 text-left text-sm font-medium shadow-sm transition hover:-translate-y-0.5 hover:bg-white disabled:cursor-not-allowed disabled:opacity-55"
                      >
                        {prompt}
                      </button>
                    ))}
                  </div>
                </motion.div>
              </div>
            ) : null}

            {messages.map((message, index) => (
              <motion.div
                key={message.id}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.25, delay: Math.min(index * 0.02, 0.16) }}
                className={cn("flex gap-3", message.role === "user" ? "justify-end" : "justify-start")}
              >
                {message.role === "assistant" ? (
                  <Avatar className="mt-1 h-9 w-9 border border-white/60 bg-[#eee3ff]">
                    <AvatarFallback>{initials}</AvatarFallback>
                  </Avatar>
                ) : null}
                <div
                  className={cn(
                    "max-w-[86%] rounded-[1.15rem] px-4 py-3 text-sm leading-6 shadow-sm sm:max-w-[76%]",
                    message.role === "user"
                      ? "bg-[#7c5cff] text-white shadow-[0_16px_42px_rgba(124,92,255,0.24)]"
                      : "border border-white/60 bg-white/76 text-[#2e2823]",
                  )}
                >
                  {message.content ? (
                    <div className="prose prose-sm max-w-none prose-p:my-2 prose-ul:my-2 prose-li:my-1">
                      <ReactMarkdown remarkPlugins={[remarkGfm]} rehypePlugins={[rehypeSanitize]}>
                        {message.content}
                      </ReactMarkdown>
                    </div>
                  ) : (
                    <div className="flex items-center gap-3 text-[#6b55e7]">
                      <Loader2 className="h-4 w-4 animate-spin" />
                      <VoiceWave bars={9} />
                    </div>
                  )}
                  {message.role === "assistant" && message.content ? (
                    <Button
                      className="mt-3 rounded-full bg-white/72"
                      size="sm"
                      variant="outline"
                      onClick={() => void speak(message)}
                      disabled={isSpeakingId === message.id}
                    >
                      {isSpeakingId === message.id ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        <Volume2 className="h-4 w-4" />
                      )}
                      Ascolta
                    </Button>
                  ) : null}
                </div>
                {message.role === "user" ? (
                  <Avatar className="mt-1 h-9 w-9 border border-white/60 bg-white/76">
                    <AvatarFallback>
                      <User className="h-4 w-4" />
                    </AvatarFallback>
                  </Avatar>
                ) : null}
              </motion.div>
            ))}
          </div>

          <div className="border-t border-white/55 bg-white/40 p-4 backdrop-blur-xl">
            {error ? (
              <p className="mb-3 rounded-[1rem] border border-[#f1b2a8] bg-[#fff0ed] px-4 py-3 text-sm text-[#b93e2f]">
                {error}
              </p>
            ) : null}
            {!canChat ? (
              <p className="mb-3 rounded-[1rem] border border-[#ead1a0] bg-[#fff7de] px-4 py-3 text-sm text-[#7c5b17]">
                Aspetta che il materiale diventi pronto: poi potrai usarlo con chat, quiz, voce e flashcard.
              </p>
            ) : null}
            <form
              className="flex gap-2 rounded-full border border-white/65 bg-white/76 p-2 shadow-[0_18px_45px_rgba(78,58,41,0.10)]"
              onSubmit={(event) => {
                event.preventDefault();
                void sendMessage();
              }}
            >
              <Input
                value={input}
                onChange={(event) => setInput(event.target.value)}
                placeholder="Chiedi qualcosa su questo materiale..."
                disabled={isSending || !canChat}
                className="h-12 flex-1 rounded-full border-0 bg-transparent px-4 shadow-none focus-visible:ring-0"
              />
              <Button
                type="button"
                size="icon"
                variant={isRecording ? "destructive" : "secondary"}
                onClick={() => void toggleRecording()}
                disabled={isSending || !canChat}
                className="h-12 w-12 rounded-full"
                aria-label={isRecording ? "Ferma registrazione" : "Registra domanda"}
              >
                {isRecording ? <Square className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
              </Button>
              <Button
                type="submit"
                size="icon"
                disabled={isSending || input.trim().length === 0 || !canChat}
                className="h-12 w-12 rounded-full bg-[#7c5cff] hover:bg-[#6d55ed]"
                aria-label="Invia domanda"
              >
                {isSending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
              </Button>
            </form>
          </div>
        </div>

        <aside className="space-y-4">
          <div className="overflow-hidden rounded-[1.35rem] border border-white/55 bg-white/50 p-4 shadow-[0_24px_70px_rgba(80,58,42,0.12)] backdrop-blur-xl">
            <div className="mb-4 flex items-center justify-between gap-3">
              <div>
                <p className="text-sm text-[#6a5d54]">Compagno attivo</p>
                <h2 className="text-2xl font-semibold">{avatarName}</h2>
                <p className="text-sm text-muted-foreground">{persona.name}</p>
              </div>
              <span className="rounded-full bg-[#dff6e8] px-3 py-1 text-xs font-semibold text-[#178957]">Online</span>
            </div>
            <AvatarStage
              avatarStyle={avatarStyle}
              avatarOutfit={avatarOutfit}
              avatarAccessory={avatarAccessory}
              avatarRoom={avatarRoom}
              avatarPalette={avatarPalette}
              mode="full"
              showChrome
              className="h-[24rem] min-h-0"
              avatarClassName="h-[92%] max-w-[23rem]"
            />
          </div>

          <div className="rounded-[1.35rem] border border-white/55 bg-white/52 p-5 shadow-[0_24px_70px_rgba(80,58,42,0.10)] backdrop-blur-xl">
            <p className="flex items-center gap-2 text-sm font-semibold text-[#6b55e7]">
              <ShieldCheck className="h-4 w-4" />
              Regole della sessione
            </p>
            <div className="mt-4 space-y-3 text-sm text-[#5f534b]">
              <InfoLine icon={BrainCircuit} text="Le risposte usano i chunk indicizzati del tuo materiale." />
              <InfoLine icon={WandSparkles} text={`Personalita attiva: ${persona.name}.`} />
              <InfoLine icon={BookOpen} text={studyGoal ? `Obiettivo: ${studyGoal}.` : "Puoi chiedere esempi, mappe, quiz e ripasso."} />
            </div>
          </div>
        </aside>
      </div>
    </section>
  );
}

function InfoLine({ icon: Icon, text }: { icon: React.ComponentType<{ className?: string }>; text: string }) {
  return (
    <div className="flex gap-3 rounded-[1rem] bg-white/62 p-3">
      <Icon className="mt-0.5 h-4 w-4 shrink-0 text-[#7c5cff]" />
      <p className="leading-6">{text}</p>
    </div>
  );
}
