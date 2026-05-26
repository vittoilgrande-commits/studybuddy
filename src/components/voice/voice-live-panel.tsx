"use client";

import { useRef, useState } from "react";
import { Loader2, Mic, Phone, PhoneOff } from "lucide-react";
import { getVoicePipelineEvent } from "@/features/voice";
import type { VoiceConnectionState } from "@/features/voice";
import { VoiceWave } from "@/components/premium/voice-wave";
import { Button } from "@/components/ui/button";
import { useAvatarStore } from "@/features/avatar";

interface RealtimeSessionResponse {
  client_secret?: {
    value?: string;
  };
  value?: string;
  error?: string;
}

export function VoiceLivePanel({ materialId }: { materialId: string }) {
  const peerRef = useRef<RTCPeerConnection | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [status, setStatus] = useState<VoiceConnectionState>("idle");
  const [isConnecting, setIsConnecting] = useState(false);
  const [isLive, setIsLive] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { send } = useAvatarStore();
  const pipeline = getVoicePipelineEvent(status);
  const signalLabel =
    pipeline.avatarSignal === "listen"
      ? "ascolto"
      : pipeline.avatarSignal === "think"
        ? "ragiono"
        : pipeline.avatarSignal === "speak"
          ? "parlo"
          : pipeline.avatarSignal === "interrupt"
            ? "interrompo"
            : "pronto";

  const setPipelineStatus = (nextStatus: VoiceConnectionState) => {
    setStatus(nextStatus);

    if (nextStatus === "requesting-permission" || nextStatus === "listening") {
      send({ type: "VOICE_CONNECTED" });
    } else if (nextStatus === "thinking" || nextStatus === "transcribing") {
      send({ type: "AI_THINKING" });
    } else if (nextStatus === "speaking") {
      send({ type: "AI_SPEAKING" });
    } else if (nextStatus === "idle" || nextStatus === "error") {
      send({ type: "VOICE_DISCONNECTED" });
    }
  };

  const start = async () => {
    setIsConnecting(true);
    setError(null);
    setPipelineStatus("requesting-permission");
    let media: MediaStream | null = null;

    try {
      if (!navigator.mediaDevices?.getUserMedia) {
        throw new Error("Microfono non disponibile in questo browser.");
      }

      media = await navigator.mediaDevices.getUserMedia({ audio: true });
      setPipelineStatus("thinking");

      const sessionResponse = await fetch("/api/realtime/session", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ materialId, reservedMinutes: 3 }),
      });
      const session = (await sessionResponse.json()) as RealtimeSessionResponse;

      if (!sessionResponse.ok) {
        throw new Error(session.error ?? "Non riesco ad aprire la stanza voce in tempo reale.");
      }

      const ephemeralKey = session.client_secret?.value ?? session.value;

      if (!ephemeralKey) {
        throw new Error("La sessione voce non ha restituito un token valido.");
      }

      const activeMedia = media;
      const peer = new RTCPeerConnection();
      peerRef.current = peer;
      activeMedia.getTracks().forEach((track) => peer.addTrack(track, activeMedia));

      peer.ontrack = (event) => {
        if (audioRef.current) {
          audioRef.current.srcObject = event.streams[0];
        }
      };

      const channel = peer.createDataChannel("oai-events");
      channel.onopen = () => {
        setPipelineStatus("speaking");
        channel.send(
          JSON.stringify({
            type: "response.create",
            response: {
              instructions:
                "Saluta lo studente in italiano con tono caldo e chiedi quale parte del materiale vuole ripassare.",
            },
          }),
        );
      };
      channel.onmessage = (event) => {
        try {
          const payload = JSON.parse(String(event.data)) as { type?: string };
          if (payload.type?.includes("response.audio.delta")) {
            setPipelineStatus("speaking");
          }
          if (payload.type?.includes("input_audio_buffer.speech_started")) {
            setPipelineStatus("listening");
          }
          if (payload.type?.includes("response.done")) {
            setPipelineStatus("listening");
          }
        } catch {
          setPipelineStatus("listening");
        }
      };

      setPipelineStatus("thinking");
      const offer = await peer.createOffer();
      await peer.setLocalDescription(offer);

      const sdpResponse = await fetch("https://api.openai.com/v1/realtime/calls?model=gpt-realtime-2", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${ephemeralKey}`,
          "Content-Type": "application/sdp",
        },
        body: offer.sdp,
      });

      if (!sdpResponse.ok) {
        throw new Error(await sdpResponse.text());
      }

      await peer.setRemoteDescription({
        type: "answer",
        sdp: await sdpResponse.text(),
      });
      setIsLive(true);
      setPipelineStatus("listening");
    } catch (startError) {
      media?.getTracks().forEach((track) => track.stop());
      setError(startError instanceof Error ? startError.message : "La stanza voce non e' partita.");
      stop();
      setPipelineStatus("error");
    } finally {
      setIsConnecting(false);
    }
  };

  const stop = () => {
    peerRef.current?.getSenders().forEach((sender) => sender.track?.stop());
    peerRef.current?.close();
    peerRef.current = null;
    setIsLive(false);
    setPipelineStatus("idle");
  };

  return (
    <div className="relative overflow-hidden rounded-[1.6rem] border border-white/60 bg-white/62 p-5 shadow-[0_24px_70px_rgba(77,61,47,0.14)] backdrop-blur-xl">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_18%_12%,rgba(255,255,255,0.9),transparent_28%),radial-gradient(circle_at_82%_20%,rgba(124,92,255,0.18),transparent_34%)]" />
      <div className="relative space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-sm font-medium text-[#7c5cff]">Stanza voce</p>
            <h2 className="mt-1 text-2xl font-semibold tracking-normal">Ripasso in tempo reale</h2>
            <p className="mt-2 max-w-xl text-sm leading-6 text-muted-foreground">
              Avvia il microfono quando sei pronto. Se la chiave OpenAI non risulta configurata, la pagina resta utilizzabile e mostra un errore chiaro.
            </p>
          </div>
          <span className="rounded-full bg-white/72 px-4 py-2 text-sm font-medium text-[#6b5d53] shadow-sm">
            Stato: {signalLabel}
          </span>
        </div>
        <audio ref={audioRef} autoPlay />
        <div className="grid gap-4 rounded-[1.25rem] border border-white/70 bg-white/58 p-4 text-sm shadow-sm md:grid-cols-[minmax(0,1fr)_18rem] md:items-center">
          <div className="flex min-w-0 items-center gap-3">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#eee3ff] text-[#6b55e7]">
              <Mic className="h-5 w-5" />
            </span>
            <div>
              <p className="font-medium text-[#241f1b]">{pipeline.subtitle}</p>
              <p className="mt-1 text-xs text-muted-foreground">Pipeline: microfono, contesto del materiale, risposta vocale e avatar.</p>
            </div>
          </div>
          <VoiceWave bars={26} className={status === "idle" || status === "error" ? "opacity-35" : ""} />
        </div>
        {status === "error" ? (
          <div className="rounded-[1rem] border border-[#f0c9b4] bg-[#fff4ec] px-4 py-3 text-sm text-[#9a4c1f]">
            La chat e gli strumenti di studio restano disponibili anche se la voce non parte.
          </div>
        ) : null}
        {error ? (
          <p className="rounded-[1rem] border border-destructive/40 bg-destructive/10 px-4 py-3 text-sm text-destructive">
            {error}
          </p>
        ) : null}
        <div className="flex flex-wrap gap-3">
          <Button onClick={() => void start()} disabled={isConnecting || isLive} className="rounded-full bg-[#7c5cff] px-5 hover:bg-[#6f52ef]">
            {isConnecting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Phone className="h-4 w-4" />}
            Avvia voce live
          </Button>
          <Button variant="outline" onClick={stop} disabled={!isLive} className="rounded-full bg-white/72">
            <PhoneOff className="h-4 w-4" />
            Termina
          </Button>
        </div>
      </div>
    </div>
  );
}
