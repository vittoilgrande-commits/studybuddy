import Link from "next/link";
import type { DesignSystemNavItem } from "@/lib/design-system";
import { cn } from "@/lib/utils";

export function FloatingDock({
  items,
  className,
}: {
  items: DesignSystemNavItem[];
  className?: string;
}) {
  return (
    <nav
      className={cn(
        "flex items-center gap-3 rounded-[1.6rem] border border-white/60 bg-white/68 p-3 shadow-[0_24px_70px_rgba(75,57,42,0.18)] backdrop-blur-xl",
        className,
      )}
    >
      {items.map((item) => (
        <Link key={item.href} href={item.href} className="group flex flex-col items-center gap-2 text-xs font-medium">
          <span className="flex h-14 w-14 items-center justify-center rounded-full bg-white/72 shadow-sm transition-transform duration-300 group-hover:-translate-y-1">
            <item.icon className="h-5 w-5" />
          </span>
          {item.label}
        </Link>
      ))}
    </nav>
  );
}
