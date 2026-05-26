import "server-only";
import OpenAI from "openai";
import { getOpenAiApiKey } from "@/lib/env";

let openai: OpenAI | null = null;

export function getOpenAIClient() {
  openai ??= new OpenAI({
    apiKey: getOpenAiApiKey(),
  });

  return openai;
}
