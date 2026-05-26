import "server-only";

import crypto from "node:crypto";
import { getSupabaseServiceRoleKey } from "@/lib/env";
import type { QuizQuestion } from "@/services/study-generation";

const TOKEN_VERSION = "v1";
const TOKEN_TTL_MS = 1000 * 60 * 60 * 6;

export interface QuizTokenPayload {
  version: typeof TOKEN_VERSION;
  userId: string;
  materialId: string;
  mode: "practice" | "exam";
  questions: QuizQuestion[];
  expiresAt: string;
}

export function createQuizToken(input: {
  userId: string;
  materialId: string;
  mode: "practice" | "exam";
  questions: QuizQuestion[];
}) {
  const payload: QuizTokenPayload = {
    version: TOKEN_VERSION,
    userId: input.userId,
    materialId: input.materialId,
    mode: input.mode,
    questions: input.questions,
    expiresAt: new Date(Date.now() + TOKEN_TTL_MS).toISOString(),
  };
  const encodedPayload = base64url(JSON.stringify(payload));
  const signature = sign(encodedPayload);

  return `${encodedPayload}.${signature}`;
}

export function verifyQuizToken(token: string, input: { userId: string; materialId: string; mode: "practice" | "exam" }) {
  const [encodedPayload, signature] = token.split(".");

  if (!encodedPayload || !signature) {
    throw new Error("Quiz token non valido.");
  }

  const expectedSignature = sign(encodedPayload);

  if (!timingSafeEqual(signature, expectedSignature)) {
    throw new Error("Quiz token non valido.");
  }

  const payload = JSON.parse(Buffer.from(encodedPayload, "base64url").toString("utf8")) as QuizTokenPayload;

  if (
    payload.version !== TOKEN_VERSION ||
    payload.userId !== input.userId ||
    payload.materialId !== input.materialId ||
    payload.mode !== input.mode ||
    Date.parse(payload.expiresAt) < Date.now() ||
    !Array.isArray(payload.questions) ||
    payload.questions.length === 0
  ) {
    throw new Error("Quiz scaduto o non valido. Rigeneralo.");
  }

  return payload;
}

function sign(encodedPayload: string) {
  return crypto.createHmac("sha256", getQuizSecret()).update(encodedPayload).digest("base64url");
}

function getQuizSecret() {
  return process.env.STUDYBUDDY_QUIZ_TOKEN_SECRET || getSupabaseServiceRoleKey();
}

function base64url(value: string) {
  return Buffer.from(value, "utf8").toString("base64url");
}

function timingSafeEqual(a: string, b: string) {
  const left = Buffer.from(a);
  const right = Buffer.from(b);

  return left.length === right.length && crypto.timingSafeEqual(left, right);
}
