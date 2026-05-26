"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { FileText, ImageIcon, LinkIcon, Loader2, Sparkles, Upload } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";
import { PremiumPanel } from "@/components/premium/premium-panel";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

type UploadMode = "file" | "text" | "youtube";

interface UploadResult {
  materialId?: string;
  status?: "pending" | "processing" | "ready" | "error";
  error?: string;
  errorMessage?: string;
  pageCount?: number;
}

const MAX_UPLOAD_BYTES = 10 * 1024 * 1024;
const allowedExtensions = [".pdf", ".txt", ".md", ".png", ".jpg", ".jpeg"];

export function MaterialUploadForm() {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [mode, setMode] = useState<UploadMode>("file");
  const [title, setTitle] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [text, setText] = useState("");
  const [youtubeUrl, setYoutubeUrl] = useState("");
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);

  const validate = () => {
    if (mode === "file") {
      if (!file) {
        return "Scegli un file PDF, TXT, Markdown, PNG, JPG o JPEG.";
      }

      return validateFile(file);
    }

    if (mode === "text" && text.trim().length === 0) {
      return "Incolla un testo prima di preparare il materiale.";
    }

    if (mode === "text" && new Blob([text]).size > MAX_UPLOAD_BYTES) {
      return "Il testo deve restare sotto i 10MB.";
    }

    if (mode === "youtube") {
      try {
        const url = new URL(youtubeUrl);

        if (!["youtube.com", "www.youtube.com", "youtu.be", "m.youtube.com"].includes(url.hostname)) {
          return "Incolla un link YouTube valido.";
        }
      } catch {
        return "Incolla un link YouTube valido.";
      }
    }

    return null;
  };

  const upload = async () => {
    setError(null);
    const validationError = validate();

    if (validationError) {
      setError(validationError);
      return;
    }

    const formData = new FormData();
    formData.set("mode", mode);
    formData.set("title", title);

    if (mode === "file" && file) {
      formData.set("file", file);
    }

    if (mode === "text") {
      formData.set("text", text);
    }

    if (mode === "youtube") {
      formData.set("youtubeUrl", youtubeUrl);
    }

    setIsUploading(true);
    setProgress(1);

    try {
      const result = await uploadWithProgress(formData, setProgress);

      if (result.error) {
        throw new Error(result.error);
      }

      if (!result.materialId) {
        throw new Error("Materiale preparato, ma non riesco ad aprire la scheda.");
      }

      setProgress(96);
      const processResponse = await fetch("/api/process-material", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ materialId: result.materialId }),
      });
      const processPayload = (await processResponse.json().catch(() => null)) as UploadResult | null;

      if (!processResponse.ok) {
        throw new Error(processPayload?.error ?? "Materiale caricato, ma la preparazione non e' partita.");
      }

      router.push(`/dashboard/materials/${result.materialId}`);
      router.refresh();
    } catch (uploadError) {
      setError(uploadError instanceof Error ? uploadError.message : "Caricamento non riuscito.");
    } finally {
      setIsUploading(false);
    }
  };

  const selectedFileIsLargePdf =
    file?.name.toLowerCase().endsWith(".pdf") && file.size > 5 * 1024 * 1024;

  return (
    <div className="grid gap-4 lg:grid-cols-[1fr_18rem]">
      <PremiumPanel className="p-5">
        <div className="mb-5 flex items-center gap-3">
          <span className="flex h-11 w-11 items-center justify-center rounded-full bg-[#eee3ff] text-[#6b55e7]">
            <Sparkles className="h-5 w-5" />
          </span>
          <div>
            <h2 className="text-xl font-semibold">Nuovo materiale</h2>
            <p className="text-sm text-muted-foreground">Lo preparo per chat, quiz, voce e ripasso.</p>
          </div>
        </div>
        <div className="space-y-5">
          <div className="grid gap-2">
            <Label htmlFor="title">Titolo</Label>
            <Input
              id="title"
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              placeholder="Appunti di biologia"
              className="h-12 rounded-full bg-white/72 px-5"
            />
          </div>

          <div className="grid grid-cols-3 gap-2 rounded-[1rem] border border-white/70 bg-white/42 p-1">
            <ModeButton active={mode === "file"} onClick={() => setMode("file")} icon={Upload}>
              File
            </ModeButton>
            <ModeButton active={mode === "text"} onClick={() => setMode("text")} icon={FileText}>
              Testo
            </ModeButton>
            <ModeButton active={mode === "youtube"} onClick={() => setMode("youtube")} icon={LinkIcon}>
              YouTube
            </ModeButton>
          </div>

          {mode === "file" ? (
            <div
              className={cn(
                "flex min-h-44 cursor-pointer flex-col items-center justify-center gap-3 rounded-lg border border-dashed p-6 text-center transition-colors",
                file ? "border-primary bg-primary/5" : "hover:bg-muted/70",
              )}
              onClick={() => fileInputRef.current?.click()}
              onDragOver={(event) => event.preventDefault()}
              onDrop={(event) => {
                event.preventDefault();
                setFile(event.dataTransfer.files.item(0));
              }}
            >
              <input
                ref={fileInputRef}
                className="hidden"
                type="file"
                accept=".pdf,.txt,.md,.png,.jpg,.jpeg,application/pdf,text/plain,text/markdown,image/png,image/jpeg"
                onChange={(event) => setFile(event.target.files?.item(0) ?? null)}
              />
              <div className="rounded-md bg-secondary p-3">
                {file?.type.startsWith("image/") ? <ImageIcon className="h-6 w-6" /> : <Upload className="h-6 w-6" />}
              </div>
              <div>
                <p className="font-medium">{file ? file.name : "Trascina un file o scegli dal computer"}</p>
                <p className="mt-1 text-sm text-muted-foreground">PDF, TXT, Markdown, PNG, JPG. Max 10MB.</p>
              </div>
            </div>
          ) : null}

          {mode === "text" ? (
            <div className="grid gap-2">
              <Label htmlFor="raw-text">Testo</Label>
              <textarea
                id="raw-text"
                className="min-h-56 rounded-md border bg-background px-3 py-2 text-sm outline-none transition-colors focus-visible:ring-2 focus-visible:ring-ring"
                value={text}
                onChange={(event) => setText(event.target.value)}
                placeholder="Incolla qui gli appunti..."
              />
            </div>
          ) : null}

          {mode === "youtube" ? (
            <div className="grid gap-2">
              <Label htmlFor="youtube-url">Link YouTube</Label>
              <Input
                id="youtube-url"
                value={youtubeUrl}
                onChange={(event) => setYoutubeUrl(event.target.value)}
                placeholder="https://www.youtube.com/watch?v=..."
              />
            </div>
          ) : null}

          {selectedFileIsLargePdf ? (
            <p className="rounded-md border border-amber-300 bg-amber-50 px-3 py-2 text-sm text-amber-900 dark:border-amber-700 dark:bg-amber-950 dark:text-amber-100">
              PDF grande rilevato. StudyBuddy limita l&apos;elaborazione a 200 blocchi per proteggere i tuoi crediti.
            </p>
          ) : null}

          {error ? (
            <p className="rounded-md border border-destructive/40 bg-destructive/10 px-3 py-2 text-sm text-destructive">
              {error}
            </p>
          ) : null}

          {isUploading ? (
            <div className="space-y-2">
              <div className="h-2 overflow-hidden rounded-full bg-muted">
                <div className="h-full bg-primary transition-all" style={{ width: `${progress}%` }} />
              </div>
              <p className="text-sm text-muted-foreground">
                {progress < 95 ? `Caricamento ${progress}%` : "Sto leggendo e preparando il materiale..."}
              </p>
            </div>
          ) : null}

          <Button className="h-12 w-full rounded-full bg-[#7c5cff] px-6 hover:bg-[#6f52ef] sm:w-auto" onClick={upload} disabled={isUploading}>
            {isUploading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Upload className="h-4 w-4" />}
            Prepara materiale
          </Button>
        </div>
      </PremiumPanel>

      <PremiumPanel className="p-5">
        <h2 className="text-xl font-semibold">Come lo preparo</h2>
        <div className="mt-4 space-y-3 text-sm text-muted-foreground">
          <p className="rounded-[1rem] bg-white/62 p-3">1. Estraggo testo, pagine e concetti chiave.</p>
          <p className="rounded-[1rem] bg-white/62 p-3">2. Creo memoria semantica per risposte contestuali.</p>
          <p className="rounded-[1rem] bg-white/62 p-3">3. Attivo quiz, flashcard, chat e voce.</p>
        </div>
      </PremiumPanel>
    </div>
  );
}

function ModeButton({
  active,
  children,
  icon: Icon,
  onClick,
}: {
  active: boolean;
  children: ReactNode;
  icon: LucideIcon;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      className={cn(
        "inline-flex h-10 items-center justify-center gap-2 rounded-md text-sm font-medium transition-colors",
        active ? "bg-background shadow-sm" : "text-muted-foreground hover:bg-background/70",
      )}
      onClick={onClick}
    >
      <Icon className="h-4 w-4" />
      {children}
    </button>
  );
}

function validateFile(file: File) {
  const lowerName = file.name.toLowerCase();
  const hasAllowedExtension = allowedExtensions.some((extension) => lowerName.endsWith(extension));

  if (!hasAllowedExtension) {
    return "Formato non supportato. Carica PDF, TXT, Markdown, PNG, JPG o JPEG.";
  }

  if (file.size > MAX_UPLOAD_BYTES) {
    return "I file devono restare sotto i 10MB.";
  }

  return null;
}

function uploadWithProgress(formData: FormData, onProgress: (progress: number) => void) {
  return new Promise<UploadResult>((resolve, reject) => {
    const request = new XMLHttpRequest();

    request.open("POST", "/api/materials/upload");
    request.upload.onprogress = (event) => {
      if (event.lengthComputable) {
        onProgress(Math.max(1, Math.min(94, Math.round((event.loaded / event.total) * 94))));
      }
    };
    request.onload = () => {
      onProgress(100);
      const response = JSON.parse(request.responseText || "{}") as UploadResult;

      if (request.status >= 200 && request.status < 300) {
        resolve(response);
      } else {
        reject(new Error(response.error ?? "Caricamento non riuscito."));
      }
    };
    request.onerror = () => reject(new Error("Errore di rete durante il caricamento."));
    request.send(formData);
  });
}
