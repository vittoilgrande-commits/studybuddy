"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { Sparkles } from "lucide-react";
import { adminNavItem, dashboardNavItems } from "@/components/layout/dashboard-nav";
import { cn } from "@/lib/utils";

interface SidebarProps {
  className?: string;
  displayName?: string | null;
  isAdmin?: boolean;
}

export function Sidebar({ className, displayName, isAdmin = false }: SidebarProps) {
  const pathname = usePathname();
  const items = isAdmin ? [...dashboardNavItems, adminNavItem] : dashboardNavItems;

  return (
    <aside
      className={cn(
        "relative z-40 hidden min-h-screen w-[16rem] shrink-0 border-r border-white/10 bg-[#0d1020]/72 px-4 py-6 text-white shadow-[18px_0_55px_rgba(0,0,0,0.22)] backdrop-blur-2xl md:flex md:flex-col",
        className,
      )}
    >
      <Link href="/dashboard" className="mb-8 flex items-center gap-3 text-2xl font-semibold tracking-normal text-white">
        <span className="h-11 w-11 overflow-hidden rounded-full bg-[#21172b] shadow-inner">
          <Image src="/avatars/logo-avatar.png" alt="" width={48} height={48} className="h-full w-full object-cover" />
        </span>
        <span>
          Study<span className="text-[#a895ff]">Buddy</span>
        </span>
      </Link>
      <nav className="space-y-2">
        {items.map((item) => {
          const isActive = item.href === "/dashboard" ? pathname === item.href : pathname.startsWith(item.href);

          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex h-12 items-center gap-3 rounded-[1.1rem] px-4 text-sm font-medium text-white/68 transition-colors hover:bg-white/10 hover:text-white",
                isActive && "bg-[#8b6cff]/18 text-white ring-1 ring-[#8b6cff]/28",
              )}
            >
              <item.icon className="h-5 w-5" />
              {item.label}
            </Link>
          );
        })}
      </nav>
      <div className="mt-auto space-y-5">
        <div className="rounded-[1.25rem] border border-white/10 bg-white/8 p-4 shadow-[0_18px_45px_rgba(0,0,0,0.16)]">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#8b6cff]/18">
              <Sparkles className="h-5 w-5 text-[#c9b8ff]" />
            </div>
            <div className="min-w-0">
              <p className="truncate font-medium">{displayName ?? "StudyBuddy"}</p>
              <p className="text-sm text-white/52">Profilo studio</p>
            </div>
          </div>
          <div className="mt-4 rounded-[1rem] border border-white/10 bg-[#080b16]/54 px-3 py-2 text-sm text-white/62">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#c9b8ff]">Stato</p>
            <p className="mt-1">Pronto per la prossima sessione.</p>
          </div>
        </div>
        <Link href="/dashboard/games" className="flex items-center gap-3 rounded-[1.25rem] border border-[#8b6cff]/22 bg-[#8b6cff]/16 p-4 text-[#c9b8ff] shadow-[0_18px_45px_rgba(0,0,0,0.16)]">
          <Sparkles className="h-5 w-5" />
          <span className="font-medium">Apri quiz e giochi</span>
        </Link>
      </div>
    </aside>
  );
}
