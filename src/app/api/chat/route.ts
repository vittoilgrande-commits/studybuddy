import { openai } from "@ai-sdk/openai";
import { streamText } from "ai";
import { NextResponse } from "next/server";
import { estimateChatCostCents } from "@/lib/billing/plans";
import { getOpenAiApiKey } from "@/lib/env";
import { createClient } from "@/lib/supabase/server";
import { aiRouteErrorResponse } from "@/services/ai-errors";
import { assertAiBudgetAvailable, trackAiUsage } from "@/services/ai-usage";
import { buildStudyPrompt } from "@/services/chat-prompt";
import { checkRateLimit } from "@/services/rate-limit";
import { retrieveContext } from "@/services/rag";
import type { MessageRole } from "@/types/database";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 30;

interface ChatRequestBody {
  materialId?: string;
  sessionId?: string;
  message?: string;
}

export async function POST(request: Request) {
  const supabase = await createClient();
  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError || !user) {
    return NextResponse.json({ error: "You must be signed in to chat." }, { status: 401 });
  }

  const rateLimit = checkRateLimit("chat", user.id, { limit: 30, windowMs: 60_000 });

  if (!rateLimit.ok) {
    return NextResponse.json(
      { error: "Troppe richieste chat ravvicinate. Riprova tra poco." },
      { status: 429, headers: { "Retry-After": String(rateLimit.retryAfterSeconds) } },
    );
  }

  const body = (await request.json().catch(() => null)) as ChatRequestBody | null;
  const materialId = body?.materialId;
  const userMessage = body?.message?.trim();

  if (!materialId || !userMessage) {
    return NextResponse.json({ error: "Missing materialId or message." }, { status: 400 });
  }

  const { data: material, error: materialError } = await supabase
    .from("materials")
    .select("id,title,status")
    .eq("id", materialId)
    .eq("user_id", user.id)
    .single();

  if (materialError || !material) {
    return NextResponse.json({ error: "Material not found." }, { status: 404 });
  }

  if (material.status !== "ready") {
    return NextResponse.json({ error: "This material is not ready for chat yet." }, { status: 409 });
  }

  try {
    const [{ data: profile }, context] = await Promise.all([
      supabase
        .from("profiles")
        .select("avatar_name,avatar_personality,avatar_style")
        .eq("user_id", user.id)
        .single(),
      retrieveContext(userMessage, material.id, 5, user.id),
    ]);
    const systemPrompt = buildStudyPrompt({
      avatarName: profile?.avatar_name ?? null,
      avatarPersonality: profile?.avatar_personality ?? null,
      avatarStyle: profile?.avatar_style ?? null,
      materialTitle: material.title,
      context,
    });
    const sessionId = await resolveSessionId(body.sessionId, user.id, material.id);
    const history = await getSessionHistory(sessionId);
    const historyChars = history.reduce((sum, message) => sum + message.content.length, 0);
    const estimatedCostCents = estimateChatCostCents(systemPrompt.length + historyChars + userMessage.length);

    await assertAiBudgetAvailable(user.id, "chat_message", estimatedCostCents, 1);
    getOpenAiApiKey();

    const { error: userMessageError } = await supabase.from("messages").insert({
      session_id: sessionId,
      role: "user",
      content: userMessage,
    });

    if (userMessageError) {
      return NextResponse.json({ error: userMessageError.message }, { status: 500 });
    }

    const result = streamText({
      model: openai("gpt-4o-mini"),
      system: systemPrompt,
      messages: [...history, { role: "user", content: userMessage }],
      onFinish: async ({ text }) => {
        await Promise.all([
          supabase.from("messages").insert({
            session_id: sessionId,
            role: "assistant",
            content: text,
          }),
          trackAiUsage({
            userId: user.id,
            operation: "chat_message",
            estimatedCostCents: estimateChatCostCents(systemPrompt.length + historyChars + userMessage.length, text.length),
            metadata: {
              materialId: material.id,
              sessionId,
            },
          }),
        ]);
      },
    });

    result.consumeStream();

    return result.toTextStreamResponse({
      headers: {
        "x-studybuddy-session-id": sessionId,
      },
    });
  } catch (error) {
    return aiRouteErrorResponse(error, "Chat failed.");
  }
}

async function getSessionHistory(sessionId: string) {
  const supabase = await createClient();
  const { data } = await supabase
    .from("messages")
    .select("role,content,created_at")
    .eq("session_id", sessionId)
    .order("created_at", { ascending: false })
    .limit(10);

  return (data ?? [])
    .reverse()
    .filter((message) => message.role === "user" || message.role === "assistant")
    .map((message) => ({
      role: message.role as MessageRole,
      content: message.content,
    }));
}

async function resolveSessionId(sessionId: string | undefined, userId: string, materialId: string) {
  const supabase = await createClient();

  if (sessionId) {
    const { data } = await supabase
      .from("sessions")
      .select("id")
      .eq("id", sessionId)
      .eq("user_id", userId)
      .eq("material_id", materialId)
      .eq("type", "chat")
      .single();

    if (data) {
      return data.id;
    }
  }

  const { data, error } = await supabase
    .from("sessions")
    .insert({
      user_id: userId,
      material_id: materialId,
      type: "chat",
    })
    .select("id")
    .single();

  if (error || !data) {
    throw new Error(error?.message ?? "Could not create chat session.");
  }

  return data.id;
}
