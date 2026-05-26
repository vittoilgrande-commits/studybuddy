"use client";

import { motion } from "framer-motion";
import { Mic, Volume2 } from "lucide-react";
import { cn } from "@/lib/utils";

export function VoiceStatePill({
  state,
  className,
}: {
  state: "idle" | "listening" | "speaking";
  className?: string;
}) {
  const label = state === "listening" ? "Ascolto" : state === "speaking" ? "Sto parlando" : "Modalita voce";
  const Icon = state === "speaking" ? Volume2 : Mic;

  return (
    <div
      className={cn(
        "inline-flex h-12 items-center gap-3 rounded-full border border-white/60 bg-white/68 px-4 text-sm font-medium shadow-sm backdrop-blur-xl",
        className,
      )}
    >
      <Icon className="h-4 w-4 text-[#7c5cff]" />
      <span>{label}</span>
      <div className="flex items-center gap-1">
        {[0, 1, 2].map((index) => (
          <motion.span
            key={index}
            className="h-2 w-1 rounded-full bg-[#7c5cff]"
            animate={{ height: state === "idle" ? 8 : [8, 18, 8] }}
            transition={{ duration: 0.8, repeat: Infinity, delay: index * 0.12 }}
          />
        ))}
      </div>
    </div>
  );
}
