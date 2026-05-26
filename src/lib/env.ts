function readPublicEnv(name: "NEXT_PUBLIC_SUPABASE_URL" | "NEXT_PUBLIC_SUPABASE_ANON_KEY") {
  const value = process.env[name];

  if (!value) {
    throw new Error(`Missing required environment variable: ${name}`);
  }

  return value;
}

export class MissingOpenAiApiKeyError extends Error {
  readonly code = "openai_not_configured";

  constructor() {
    super("Le funzioni AI non sono ancora attive in questo ambiente. Potrai usare questa funzione appena saranno abilitate.");
    this.name = "MissingOpenAiApiKeyError";
  }
}

export function getSupabasePublicConfig() {
  return {
    url: readPublicEnv("NEXT_PUBLIC_SUPABASE_URL"),
    anonKey: readPublicEnv("NEXT_PUBLIC_SUPABASE_ANON_KEY"),
  };
}

export function getSupabaseServiceRoleKey() {
  const value = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!value) {
    throw new Error("Missing required environment variable: SUPABASE_SERVICE_ROLE_KEY");
  }

  return value;
}

export function getOpenAiApiKey() {
  const value = process.env.OPENAI_API_KEY;

  if (!value) {
    throw new MissingOpenAiApiKeyError();
  }

  return value;
}

export function isOpenAiConfigured() {
  return Boolean(process.env.OPENAI_API_KEY?.trim());
}

export function getStripeSecretKey() {
  return process.env.STRIPE_SECRET_KEY?.trim() || null;
}

export function getStripeWebhookSecret() {
  return process.env.STRIPE_WEBHOOK_SECRET?.trim() || null;
}

export function getStripePriceId(planId: "monthly" | "quarterly" | "annual") {
  const envName = {
    monthly: "STRIPE_PRICE_MONTHLY",
    quarterly: "STRIPE_PRICE_QUARTERLY",
    annual: "STRIPE_PRICE_ANNUAL",
  }[planId];

  return process.env[envName]?.trim() || null;
}

export function getAppUrl() {
  return (
    process.env.NEXT_PUBLIC_SITE_URL?.trim() ||
    process.env.NEXT_PUBLIC_APP_URL?.trim() ||
    process.env.VERCEL_URL?.trim()?.replace(/^/, "https://") ||
    "http://localhost:3000"
  );
}
