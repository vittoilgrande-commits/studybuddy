import { cn } from "@/lib/utils";

export function PremiumPanel({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "rounded-[1.35rem] border border-white/55 bg-white/58 shadow-[0_24px_60px_rgba(75,57,42,0.13)] backdrop-blur-xl",
        className,
      )}
    >
      {children}
    </div>
  );
}
