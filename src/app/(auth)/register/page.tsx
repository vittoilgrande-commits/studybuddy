import { redirect } from "next/navigation";
import { AuthCard } from "@/components/auth/auth-card";
import { AuthHero, AuthHeroMini } from "@/components/auth/auth-hero";
import { createClient } from "@/lib/supabase/server";
import { register } from "../actions";

export const metadata = {
  title: "Register",
};

export default async function RegisterPage({
  searchParams,
}: {
  searchParams: Promise<{ message?: string }>;
}) {
  const resolvedSearchParams = await searchParams;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (user) {
    redirect("/dashboard");
  }

  return (
    <main className="relative grid min-h-screen place-items-center overflow-hidden bg-[#080b16] px-5 py-10 text-white">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_18%_12%,rgba(139,108,255,0.38),transparent_28%),radial-gradient(circle_at_78%_22%,rgba(255,178,101,0.22),transparent_34%),linear-gradient(135deg,#080b16_0%,#111324_48%,#2c1d23_100%)]" />
      <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.035)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.028)_1px,transparent_1px)] bg-[size:4rem_4rem] opacity-45" />
      <div className="relative grid w-full max-w-6xl overflow-hidden rounded-[1.8rem] border border-white/12 bg-white/8 shadow-[0_30px_90px_rgba(0,0,0,0.34)] backdrop-blur-xl lg:grid-cols-[1fr_28rem]">
        <AuthHero />
        <div className="flex flex-col justify-center p-6 sm:p-10">
          <AuthHeroMini />
          <p className="mb-6 text-3xl font-semibold">Scegli il tuo compagno di studio</p>
          <AuthCard mode="register" action={register} message={resolvedSearchParams.message} />
        </div>
      </div>
    </main>
  );
}
