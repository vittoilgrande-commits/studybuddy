import "server-only";
import { createAdminClient } from "@/lib/supabase/admin";
import { estimateEmbeddingCostCents } from "@/lib/billing/plans";
import { assertAiBudgetAvailable, trackAiUsage } from "@/services/ai-usage";
import { EMBEDDING_MODEL } from "@/services/material-processing";
import { getOpenAIClient } from "@/services/openai";
import type { RetrievalChunk, RetrievalContext, RetrievalRequest } from "@/features/rag/types";

type MatchChunkRow = {
  id: string;
  material_id: string;
  content: string;
  chunk_index: number;
  similarity: number;
};

function formatSources(sources: RetrievalChunk[]) {
  return sources
    .map((chunk, index) => {
      const score = Math.round(chunk.similarity * 100);
      return `[Source ${index + 1} | chunk ${chunk.chunkIndex} | relevance ${score}%]\n${chunk.content}`;
    })
    .join("\n\n");
}

export async function retrieveStudyContext(request: RetrievalRequest): Promise<RetrievalContext> {
  const trimmedQuery = request.query.trim();

  if (!trimmedQuery) {
    return {
      query: request.query,
      sources: [],
      formattedContext: "",
    };
  }

  if (request.userId) {
    await assertAiBudgetAvailable(request.userId, "rag_retrieval", estimateEmbeddingCostCents(trimmedQuery.length), 1);
  }

  const embeddingResponse = await getOpenAIClient().embeddings.create({
    model: EMBEDDING_MODEL,
    input: trimmedQuery,
  });

  const queryEmbedding = embeddingResponse.data[0]?.embedding;

  if (request.userId) {
    await trackAiUsage({
      userId: request.userId,
      operation: "rag_retrieval",
      estimatedCostCents: estimateEmbeddingCostCents(trimmedQuery.length),
      metadata: {
        materialId: request.materialId,
        topK: request.topK,
      },
    });
  }

  if (!queryEmbedding) {
    return {
      query: trimmedQuery,
      sources: [],
      formattedContext: "",
    };
  }

  const { data, error } = await createAdminClient().rpc("match_chunks", {
    query_embedding: queryEmbedding,
    match_material_id: request.materialId,
    match_count: request.topK,
  });

  if (error) {
    throw new Error(error.message);
  }

  const sources = ((data ?? []) as MatchChunkRow[])
    .sort((first, second) => second.similarity - first.similarity)
    .map((row) => ({
      content: row.content,
      similarity: row.similarity,
      materialId: row.material_id,
      chunkIndex: row.chunk_index,
    }));

  return {
    query: trimmedQuery,
    sources,
    formattedContext: formatSources(sources),
  };
}
