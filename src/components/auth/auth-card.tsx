import Link from "next/link";
import { Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

interface AuthCardProps {
  mode: "login" | "register";
  action: (formData: FormData) => Promise<void>;
  message?: string;
}

export function AuthCard({ mode, action, message }: AuthCardProps) {
  const isLogin = mode === "login";

  return (
    <div className="w-full max-w-md rounded-[1.6rem] border border-white/12 bg-white/10 p-6 text-white shadow-[0_24px_70px_rgba(0,0,0,0.26)] backdrop-blur-xl">
      <div>
        <span className="inline-flex items-center gap-2 rounded-full bg-[#eee3ff] px-3 py-1.5 text-sm font-medium text-[#6b55e7]">
          <Sparkles className="h-4 w-4" />
          {isLogin ? "Bentornata nella tua stanza" : "Crea il tuo StudyBuddy"}
        </span>
        <h1 className="mt-5 text-3xl font-semibold tracking-normal">
          {isLogin ? "Il tuo compagno ti sta aspettando." : "Inizia a studiare con qualcuno accanto."}
        </h1>
        <p className="mt-3 text-sm leading-6 text-white/58">
          {isLogin
            ? "Riprendi la sessione, i materiali e la memoria emotiva del tuo percorso."
            : "Scegli il tuo nome, poi personalizzerai voce, stile e modo di aiutarti."}
        </p>
      </div>
      <div className="mt-6">
        <form action={action} className="space-y-4">
          {!isLogin ? (
            <div className="space-y-2">
              <Label htmlFor="full_name">Nome</Label>
              <Input
                id="full_name"
                name="full_name"
                type="text"
                autoComplete="name"
                placeholder="Giulia Bianchi"
                className="h-12 rounded-full border-white/12 bg-white/12 px-5 text-white placeholder:text-white/36"
              />
            </div>
          ) : null}
          <div className="space-y-2">
            <Label htmlFor="email">Email</Label>
            <Input
              id="email"
              name="email"
              type="email"
              autoComplete="email"
              placeholder="tu@email.com"
              required
              className="h-12 rounded-full border-white/12 bg-white/12 px-5 text-white placeholder:text-white/36"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="password">Password</Label>
            <Input
              id="password"
              name="password"
              type="password"
              autoComplete={isLogin ? "current-password" : "new-password"}
              minLength={6}
              required
              className="h-12 rounded-full border-white/12 bg-white/12 px-5 text-white placeholder:text-white/36"
            />
          </div>
          {message ? (
            <p className="rounded-md border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive">
              {message}
            </p>
          ) : null}
          <Button type="submit" className="h-12 w-full rounded-full bg-[#7c5cff] hover:bg-[#6f52ef]">
            {isLogin ? "Entra nella stanza" : "Crea il mio compagno"}
          </Button>
        </form>
        <p className="mt-5 text-center text-sm text-white/58">
          {isLogin ? "Non hai ancora un compagno?" : "Hai gia' un account?"}{" "}
          <Link
            href={isLogin ? "/register" : "/login"}
            className="font-medium text-primary hover:underline"
          >
            {isLogin ? "Crealo ora" : "Accedi"}
          </Link>
        </p>
      </div>
    </div>
  );
}
