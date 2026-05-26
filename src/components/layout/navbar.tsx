import Link from "next/link";
import { Bell, ChevronDown, LogOut, Menu, SlidersHorizontal, Volume2 } from "lucide-react";
import { logout } from "@/app/(auth)/actions";
import { adminNavItem, dashboardNavItems } from "@/components/layout/dashboard-nav";
import { ThemeToggle } from "@/components/providers/theme-toggle";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

interface NavbarProps {
  email?: string | null;
  avatarUrl?: string | null;
  isAdmin?: boolean;
}

export function Navbar({ email, avatarUrl, isAdmin = false }: NavbarProps) {
  const fallback = email?.slice(0, 2).toUpperCase() ?? "SB";
  const navItems = isAdmin ? [...dashboardNavItems, adminNavItem] : dashboardNavItems;

  return (
    <header className="sticky top-0 z-[100] bg-transparent">
      <div className="relative z-[110] flex h-16 items-center justify-between px-3 sm:px-5">
        <div className="flex items-center gap-3">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" className="rounded-full border border-white/15 bg-white/10 text-white shadow-sm backdrop-blur md:hidden" aria-label="Apri navigazione">
                <Menu className="h-5 w-5" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start" className="min-w-60 rounded-[1rem] border-white/15 bg-[#101426]/94 p-2 text-white shadow-[0_24px_70px_rgba(0,0,0,0.28)] backdrop-blur-xl">
              {navItems.map((item) => (
                <DropdownMenuItem key={item.href} asChild>
                  <Link href={item.href} className="flex w-full items-center gap-3 rounded-[0.8rem] px-3 py-2">
                    <item.icon className="h-4 w-4 text-[#7c5cff]" />
                    {item.label}
                  </Link>
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>

        <div className="flex items-center gap-2 sm:gap-3">
          <Button asChild variant="secondary" className="hidden h-12 rounded-[1.1rem] border border-white/15 bg-white/10 px-4 text-white shadow-sm backdrop-blur hover:bg-white/16 sm:inline-flex">
            <Link href="/dashboard/study/live">
              <Volume2 className="h-4 w-4 text-[#7c5cff]" />
              Modalita voce
            </Link>
          </Button>
          <Button asChild variant="secondary" size="icon" className="h-12 w-12 rounded-full border border-white/15 bg-white/10 text-white shadow-sm backdrop-blur hover:bg-white/16">
            <Link href="/dashboard/settings" aria-label="Impostazioni">
              <SlidersHorizontal className="h-5 w-5" />
            </Link>
          </Button>
          <Button variant="secondary" size="icon" className="relative h-12 w-12 rounded-full border border-white/15 bg-white/10 text-white shadow-sm backdrop-blur hover:bg-white/16">
            <Bell className="h-5 w-5" />
            <span className="absolute right-2.5 top-2.5 h-3 w-3 rounded-full bg-[#ff5757]" />
          </Button>
          <div className="hidden">
            <ThemeToggle />
          </div>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" className="h-12 gap-2 rounded-full border border-white/15 bg-white/10 px-2 text-white shadow-sm backdrop-blur hover:bg-white/16" aria-label="Apri menu account">
                <Avatar className="h-9 w-9">
                  <AvatarImage src={avatarUrl ?? undefined} alt="" />
                  <AvatarFallback>{fallback}</AvatarFallback>
                </Avatar>
                <ChevronDown className="hidden h-4 w-4 text-muted-foreground sm:block" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="min-w-64 rounded-[1rem] border-white/15 bg-[#101426]/94 p-2 text-white shadow-[0_24px_70px_rgba(0,0,0,0.28)] backdrop-blur-xl">
              <DropdownMenuItem className="text-white/58">{email ?? "Accesso attivo"}</DropdownMenuItem>
              {navItems.map((item) => (
                <DropdownMenuItem key={item.href} asChild>
                  <Link href={item.href} className="flex w-full items-center gap-3 rounded-[0.8rem] px-3 py-2">
                    <item.icon className="h-4 w-4 text-[#7c5cff]" />
                    {item.label}
                  </Link>
                </DropdownMenuItem>
              ))}
              <form action={logout}>
                <DropdownMenuItem asChild>
                  <button type="submit" className="flex w-full items-center rounded-[0.8rem] px-3 py-2">
                    <LogOut className="mr-2 h-4 w-4" />
                    Esci
                  </button>
                </DropdownMenuItem>
              </form>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
    </header>
  );
}
