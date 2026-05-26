export type BillingPlanId = "trial" | "monthly" | "quarterly" | "annual";

export type AiOperation =
  | "material_embedding"
  | "material_ocr"
  | "rag_retrieval"
  | "chat_message"
  | "quiz_generation"
  | "flashcard_generation"
  | "oral_exam_turn"
  | "voice_stt"
  | "voice_tts"
  | "realtime_session";

export interface PlanQuota {
  materials: number;
  chatMessages: number;
  quizGenerations: number;
  flashcardGenerations: number;
  oralTurns: number;
  sttSeconds: number;
  ttsCharacters: number;
  realtimeMinutes: number;
}

export interface BillingPlan {
  id: BillingPlanId;
  name: string;
  tagline: string;
  intervalLabel: string;
  durationMonths: number;
  priceCents: number;
  credits: number;
  aiBudgetCents: number;
  recommended?: boolean;
  quotas: PlanQuota;
}

export const CREDIT_COSTS = {
  chatMessage: 3,
  materialUpload: 12,
  quizGeneration: 25,
  flashcardSet: 20,
  oralExamTurn: 8,
  voiceMinute: 18,
  realtimeMinute: 28,
} as const;

export const REVENUE_RESERVE_RATE = 0.35;

export const PLAN_CATALOG: Record<BillingPlanId, BillingPlan> = {
  trial: {
    id: "trial",
    name: "Studio Trial",
    tagline: "Solo per provare il prodotto senza rischi di costo.",
    intervalLabel: "prova",
    durationMonths: 1,
    priceCents: 0,
    credits: 100,
    aiBudgetCents: 20,
    quotas: {
      materials: 2,
      chatMessages: 12,
      quizGenerations: 2,
      flashcardGenerations: 2,
      oralTurns: 6,
      sttSeconds: 120,
      ttsCharacters: 6000,
      realtimeMinutes: 5,
    },
  },
  monthly: {
    id: "monthly",
    name: "Companion Mensile",
    tagline: "Per studiare ogni settimana con chat, quiz e voce.",
    intervalLabel: "mese",
    durationMonths: 1,
    priceCents: 1990,
    credits: 2_000,
    aiBudgetCents: 320,
    quotas: {
      materials: 35,
      chatMessages: 700,
      quizGenerations: 120,
      flashcardGenerations: 90,
      oralTurns: 150,
      sttSeconds: 3600,
      ttsCharacters: 220000,
      realtimeMinutes: 120,
    },
  },
  quarterly: {
    id: "quarterly",
    name: "Companion 3 Mesi",
    tagline: "Il piano bilanciato per sessioni costanti e ripassi profondi.",
    intervalLabel: "3 mesi",
    durationMonths: 3,
    priceCents: 5490,
    credits: 6_800,
    aiBudgetCents: 890,
    recommended: true,
    quotas: {
      materials: 110,
      chatMessages: 2200,
      quizGenerations: 380,
      flashcardGenerations: 280,
      oralTurns: 480,
      sttSeconds: 10800,
      ttsCharacters: 700000,
      realtimeMinutes: 390,
    },
  },
  annual: {
    id: "annual",
    name: "Companion Annuale",
    tagline: "Uso intenso, piu crediti e cosmetici esclusivi.",
    intervalLabel: "anno",
    durationMonths: 12,
    priceCents: 17900,
    credits: 28_000,
    aiBudgetCents: 2900,
    quotas: {
      materials: 460,
      chatMessages: 9000,
      quizGenerations: 1500,
      flashcardGenerations: 1100,
      oralTurns: 1900,
      sttSeconds: 43200,
      ttsCharacters: 2900000,
      realtimeMinutes: 1620,
    },
  },
};

export const PAID_PLAN_IDS: Exclude<BillingPlanId, "trial">[] = ["monthly", "quarterly", "annual"];
export const DEFAULT_PLAN_ID: BillingPlanId = "trial";

export function getPlanById(planId: string | null | undefined) {
  return PLAN_CATALOG[(planId ?? DEFAULT_PLAN_ID) as BillingPlanId] ?? PLAN_CATALOG[DEFAULT_PLAN_ID];
}

export function formatCurrency(cents: number) {
  return new Intl.NumberFormat("it-IT", {
    style: "currency",
    currency: "EUR",
  }).format(cents / 100);
}

export function formatCredits(credits: number) {
  return new Intl.NumberFormat("it-IT").format(Math.max(0, Math.round(credits)));
}

export function estimateUsedCredits(plan: BillingPlan, usedAiBudgetCents: number) {
  if (plan.aiBudgetCents <= 0) {
    return 0;
  }

  return Math.min(plan.credits, Math.ceil((usedAiBudgetCents / plan.aiBudgetCents) * plan.credits));
}

export function netRevenueAfterReserveCents(priceCents: number) {
  return Math.floor(priceCents * (1 - REVENUE_RESERVE_RATE));
}

export function minimumNetProfitCents(aiBudgetCents: number) {
  return aiBudgetCents * 3;
}

export function planMeetsProfitRule(plan: BillingPlan) {
  if (plan.priceCents <= 0) {
    return true;
  }

  return netRevenueAfterReserveCents(plan.priceCents) - plan.aiBudgetCents >= minimumNetProfitCents(plan.aiBudgetCents);
}

export function getQuotaForOperation(plan: BillingPlan, operation: AiOperation) {
  switch (operation) {
    case "material_embedding":
    case "material_ocr":
      return plan.quotas.materials;
    case "rag_retrieval":
      return plan.quotas.chatMessages + plan.quotas.quizGenerations + plan.quotas.flashcardGenerations;
    case "chat_message":
      return plan.quotas.chatMessages;
    case "quiz_generation":
      return plan.quotas.quizGenerations;
    case "flashcard_generation":
      return plan.quotas.flashcardGenerations;
    case "oral_exam_turn":
      return plan.quotas.oralTurns;
    case "voice_stt":
      return plan.quotas.sttSeconds;
    case "voice_tts":
      return plan.quotas.ttsCharacters;
    case "realtime_session":
      return plan.quotas.realtimeMinutes;
  }
}

const TOKEN_CHARS = 4;
const USD_TO_EUR_WITH_FX_BUFFER = 1.05;
const COST_SAFETY_MULTIPLIER = 1.6;

const MODEL_PRICES_USD = {
  gpt4oMiniInputPerMillion: 0.15,
  gpt4oMiniOutputPerMillion: 0.6,
  gpt4oInputPerMillion: 2.5,
  gpt4oOutputPerMillion: 10,
  embedding3SmallPerMillion: 0.02,
  transcriptionPerMinute: 0.003,
  ttsPerMinute: 0.015,
  realtimeAudioInputPerMillion: 32,
  realtimeAudioOutputPerMillion: 64,
};

function estimateTokens(chars: number) {
  return Math.max(1, Math.ceil(Math.max(0, chars) / TOKEN_CHARS));
}

function usdToSafeEuroCents(usd: number) {
  return Math.max(1, Math.ceil(usd * 100 * USD_TO_EUR_WITH_FX_BUFFER * COST_SAFETY_MULTIPLIER));
}

function tokenCostUsd(inputTokens: number, outputTokens: number, inputRate: number, outputRate: number) {
  return (inputTokens / 1_000_000) * inputRate + (outputTokens / 1_000_000) * outputRate;
}

export function estimateChatCostCents(inputChars: number, outputChars = 2200) {
  return usdToSafeEuroCents(
    tokenCostUsd(
      estimateTokens(inputChars),
      estimateTokens(outputChars),
      MODEL_PRICES_USD.gpt4oMiniInputPerMillion,
      MODEL_PRICES_USD.gpt4oMiniOutputPerMillion,
    ),
  );
}

export function estimateVisionCostCents(inputChars = 1200, outputChars = 2800) {
  return usdToSafeEuroCents(
    tokenCostUsd(
      estimateTokens(inputChars),
      estimateTokens(outputChars),
      MODEL_PRICES_USD.gpt4oInputPerMillion,
      MODEL_PRICES_USD.gpt4oOutputPerMillion,
    ),
  );
}

export function estimateEmbeddingCostCents(chars: number) {
  return usdToSafeEuroCents((estimateTokens(chars) / 1_000_000) * MODEL_PRICES_USD.embedding3SmallPerMillion);
}

export function estimateStudyGenerationCostCents(inputChars: number, outputChars = 4200) {
  return estimateChatCostCents(inputChars, outputChars);
}

export function estimateTranscriptionCostCents(seconds: number) {
  return usdToSafeEuroCents((Math.max(1, seconds) / 60) * MODEL_PRICES_USD.transcriptionPerMinute);
}

export function estimateTtsCostCents(characters: number) {
  const words = Math.max(1, characters / 5);
  const minutes = Math.max(0.1, words / 150);
  return usdToSafeEuroCents(minutes * MODEL_PRICES_USD.ttsPerMinute);
}

export function estimateRealtimeReservedCostCents(minutes: number) {
  const audioTokensPerMinute = 1200;
  return usdToSafeEuroCents(
    tokenCostUsd(
      Math.ceil(minutes * audioTokensPerMinute),
      Math.ceil(minutes * audioTokensPerMinute),
      MODEL_PRICES_USD.realtimeAudioInputPerMillion,
      MODEL_PRICES_USD.realtimeAudioOutputPerMillion,
    ),
  );
}
