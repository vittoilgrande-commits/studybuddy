"use client";

import { MaterialUploadForm } from "@/components/materials/material-upload-form";
import { AvatarStage } from "@/components/avatar/avatar-stage";
import { PremiumPanel } from "@/components/premium/premium-panel";
import { Sparkles } from "lucide-react";

export default function UploadMaterialPage() {
  return (
    <section className="relative min-h-[calc(100vh-7rem)] overflow-hidden rounded-[1.55rem] bg-[#f6f1eb] p-4 shadow-[0_28px_80px_rgba(77,61,47,0.12)] sm:p-6">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_25%_8%,rgba(255,255,255,0.92),transparent_30%),radial-gradient(circle_at_76%_12%,rgba(199,181,255,0.35),transparent_32%),linear-gradient(135deg,#fff8f1_0%,#ead8cb_56%,#f0ebff_100%)]" />
      <div className="relative grid gap-5 xl:grid-cols-[minmax(0,1fr)_24rem]">
        <div>
          <div className="mb-6 max-w-3xl">
            <p className="inline-flex items-center gap-2 rounded-full bg-white/68 px-3 py-1.5 text-sm font-medium text-[#6b5d53] shadow-sm backdrop-blur">
              <Sparkles className="h-4 w-4 text-[#7c5cff]" />
              Preparazione materiale
            </p>
            <h1 className="mt-4 text-3xl font-semibold leading-tight tracking-normal sm:text-4xl">
              Dammi qualcosa da studiare. Lo trasformo in una sessione viva.
            </h1>
            <p className="mt-3 text-muted-foreground">
              PDF, appunti, immagini o video diventano contesto, domande, flashcard e ripasso con StudyBuddy.
            </p>
          </div>
          <MaterialUploadForm />
        </div>
        <PremiumPanel className="overflow-hidden p-5">
          <AvatarStage avatarStyle="senpai-calm" mode="full" showChrome={false} className="min-h-[28rem]" />
          <div className="mt-4 rounded-[1rem] bg-white/68 p-4 text-sm leading-6 text-muted-foreground">
            Quando carichi un file, lo preparo in blocchi semantici e tengo traccia dei punti che richiedono piu&apos; attenzione.
          </div>
        </PremiumPanel>
      </div>
    </section>
  );
}
