"use client";

import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

export function VoiceWave({ bars = 42, className }: { bars?: number; className?: string }) {
  return (
    <div className={cn("flex h-10 items-center gap-1", className)}>
      {Array.from({ length: bars }).map((_, index) => (
        <motion.span
          key={index}
          className="w-1 rounded-full bg-[#7c5cff]"
          animate={{ height: [8, 28 + ((index * 7) % 18), 10] }}
          transition={{
            duration: 0.9,
            repeat: Infinity,
            delay: index * 0.025,
            ease: "easeInOut",
          }}
        />
      ))}
    </div>
  );
}
