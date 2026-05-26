import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const premiumButtonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap font-medium outline-none transition-all duration-300 focus-visible:ring-2 focus-visible:ring-[#7c5cff] disabled:pointer-events-none disabled:opacity-50",
  {
    variants: {
      variant: {
        primary:
          "bg-[#7c5cff] text-white shadow-[0_16px_36px_rgba(124,92,255,0.28)] hover:-translate-y-0.5 hover:bg-[#6d55ed]",
        glass:
          "border border-white/55 bg-white/62 text-[#191514] shadow-[0_18px_48px_rgba(75,57,42,0.12)] backdrop-blur-xl hover:bg-white/78",
        quiet: "bg-[#f3ece6] text-[#2b2521] hover:bg-[#eee3ff]",
        danger: "bg-[#f04d3e] text-white shadow-[0_16px_36px_rgba(240,77,62,0.24)] hover:bg-[#dc3c31]",
      },
      size: {
        sm: "h-10 rounded-full px-4 text-sm",
        md: "h-12 rounded-[1rem] px-5 text-sm",
        lg: "h-14 rounded-[1.15rem] px-7 text-base",
        icon: "h-12 w-12 rounded-full",
      },
    },
    defaultVariants: {
      variant: "primary",
      size: "md",
    },
  },
);

export interface PremiumButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof premiumButtonVariants> {
  asChild?: boolean;
}

export const PremiumButton = React.forwardRef<HTMLButtonElement, PremiumButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : "button";

    return <Comp ref={ref} className={cn(premiumButtonVariants({ variant, size, className }))} {...props} />;
  },
);

PremiumButton.displayName = "PremiumButton";

export { premiumButtonVariants };
