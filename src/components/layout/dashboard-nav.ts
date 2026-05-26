import { BarChart3, CalendarDays, CreditCard, FileText, Gamepad2, GraduationCap, Home, Settings, ShieldCheck, Sparkles, UserRound } from "lucide-react";

export const dashboardNavItems = [
  { href: "/dashboard", label: "Home", icon: Home },
  { href: "/dashboard/materials", label: "Materiali", icon: FileText },
  { href: "/dashboard/study/live", label: "Parla", icon: CalendarDays },
  { href: "/dashboard/focus", label: "Focus", icon: Gamepad2 },
  { href: "/dashboard/games", label: "Ripasso", icon: GraduationCap },
  { href: "/dashboard/progress", label: "Progressi", icon: BarChart3 },
  { href: "/dashboard/avatar", label: "Avatar", icon: UserRound },
  { href: "/dashboard/billing", label: "Abbonamento", icon: CreditCard },
  { href: "/dashboard/settings", label: "Impostazioni", icon: Settings },
] as const;

export const adminNavItem = { href: "/dashboard/admin", label: "Admin", icon: ShieldCheck } as const;

export const companionNavItem = { href: "/dashboard/study/live", label: "Parla ora", icon: Sparkles } as const;
