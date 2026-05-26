import * as React from "react";
import { cn } from "@/lib/utils";

export const PremiumInput = React.forwardRef<HTMLInputElement, React.ComponentProps<"input">>(
  ({ className, ...props }, ref) => (
    <input
      ref={ref}
      className={cn(
        "h-12 w-full rounded-[1rem] border border-white/60 bg-white/62 px-4 text-sm text-[#191514] shadow-sm outline-none backdrop-blur-xl transition-all placeholder:text-[#8b8178] focus:border-[#7c5cff]/50 focus:ring-4 focus:ring-[#7c5cff]/12",
        className,
      )}
      {...props}
    />
  ),
);

PremiumInput.displayName = "PremiumInput";
