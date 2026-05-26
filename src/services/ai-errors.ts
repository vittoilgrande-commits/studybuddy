import "server-only";
import { NextResponse } from "next/server";
import { MissingOpenAiApiKeyError } from "@/lib/env";
import { AiBudgetError } from "@/services/ai-usage";

export function aiRouteErrorResponse(error: unknown, fallbackMessage: string) {
  if (error instanceof AiBudgetError) {
    return NextResponse.json(
      {
        error: error.message,
        code: error.code,
      },
      { status: error.status },
    );
  }

  if (error instanceof MissingOpenAiApiKeyError) {
    return NextResponse.json(
      {
        error: error.message,
        code: error.code,
      },
      { status: 503 },
    );
  }

  const message = error instanceof Error ? error.message : fallbackMessage;
  return NextResponse.json({ error: message }, { status: 500 });
}
