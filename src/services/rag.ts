import "server-only";
import { retrieveStudyContext } from "@/features/rag/server";

export async function retrieveContext(query: string, materialId: string, topK = 5, userId?: string) {
  const context = await retrieveStudyContext({ query, materialId, topK, userId });
  return context.formattedContext;
}
