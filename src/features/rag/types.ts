export interface RetrievalChunk {
  content: string;
  similarity: number;
  materialId: string;
  chunkIndex: number;
}

export interface RetrievalRequest {
  query: string;
  materialId: string;
  topK: number;
  userId?: string;
}

export interface RetrievalContext {
  query: string;
  sources: RetrievalChunk[];
  formattedContext: string;
}
