import "server-only";
import { Buffer } from "node:buffer";
import { estimateEmbeddingCostCents, estimateVisionCostCents } from "@/lib/billing/plans";
import { createAdminClient } from "@/lib/supabase/admin";
import { assertAiBudgetAvailable, trackAiUsage } from "@/services/ai-usage";
import { getOpenAIClient } from "@/services/openai";
import type { Database, MaterialType } from "@/types/database";

export const MAX_UPLOAD_BYTES = 10 * 1024 * 1024;
export const MAX_CHUNKS_PER_MATERIAL = 200;
export const SUPPORTED_EXTENSIONS = [".pdf", ".txt", ".md", ".png", ".jpg", ".jpeg"] as const;
export const EMBEDDING_MODEL = "text-embedding-3-small";
export const VISION_MODEL = "gpt-4o";

const CHUNK_WORDS = 380;
const CHUNK_OVERLAP_WORDS = 40;
const EMBEDDING_BATCH_SIZE = 100;

type MaterialRow = Database["public"]["Tables"]["materials"]["Row"];
type ChunkInsert = Database["public"]["Tables"]["chunks"]["Insert"];

interface ExtractedText {
  text: string;
  pageCount?: number;
}

export interface ProcessMaterialResult {
  materialId: string;
  status: "ready" | "error";
  chunks: number;
  errorMessage?: string;
  pageCount?: number;
}

export function getMaterialTypeFromFile(fileName: string, mimeType: string): MaterialType | null {
  const lowerName = fileName.toLowerCase();

  if (lowerName.endsWith(".pdf") || mimeType === "application/pdf") {
    return "pdf";
  }

  if (lowerName.endsWith(".txt") || lowerName.endsWith(".md") || mimeType.startsWith("text/")) {
    return "text";
  }

  if (
    lowerName.endsWith(".png") ||
    lowerName.endsWith(".jpg") ||
    lowerName.endsWith(".jpeg") ||
    mimeType === "image/png" ||
    mimeType === "image/jpeg"
  ) {
    return "image";
  }

  return null;
}

export function sanitizeFileName(fileName: string) {
  return fileName
    .normalize("NFKD")
    .replace(/[^\w.\-]+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 120);
}

export async function processMaterial(materialId: string, userId: string): Promise<ProcessMaterialResult> {
  const supabase = createAdminClient();
  const { data: material, error: materialError } = await supabase
    .from("materials")
    .select("*")
    .eq("id", materialId)
    .eq("user_id", userId)
    .single();

  if (materialError || !material) {
    throw new Error("Material not found or not owned by this user.");
  }

  await supabase
    .from("materials")
    .update({ status: "processing", error_message: null })
    .eq("id", material.id);

  try {
    const extracted = await extractMaterialText(material, userId);
    const chunks = chunkText(extracted.text);

    if (chunks.length === 0) {
      throw new Error("No readable text was found in this material.");
    }

    await supabase.from("chunks").delete().eq("material_id", material.id);
    const embeddingCostCents = estimateEmbeddingCostCents(chunks.join("\n\n").length);
    await assertAiBudgetAvailable(userId, "material_embedding", embeddingCostCents, 1);
    const embeddings = await embedChunks(chunks);
    const rows: ChunkInsert[] = chunks.map((content, index) => ({
      material_id: material.id,
      content,
      embedding: embeddings[index],
      chunk_index: index,
    }));

    for (let index = 0; index < rows.length; index += EMBEDDING_BATCH_SIZE) {
      const batch = rows.slice(index, index + EMBEDDING_BATCH_SIZE);
      const { error } = await supabase.from("chunks").insert(batch);

      if (error) {
        throw error;
      }
    }

    await supabase
      .from("materials")
      .update({ status: "ready", error_message: null })
      .eq("id", material.id);

    await trackAiUsage({
      userId,
      operation: "material_embedding",
      estimatedCostCents: embeddingCostCents,
      metadata: {
        materialId: material.id,
        chunks: rows.length,
        type: material.type,
      },
    });

    return {
      materialId: material.id,
      status: "ready",
      chunks: rows.length,
      pageCount: extracted.pageCount,
    };
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : "Processing failed.";

    await supabase
      .from("materials")
      .update({ status: "error", error_message: errorMessage })
      .eq("id", material.id);

    return {
      materialId: material.id,
      status: "error",
      chunks: 0,
      errorMessage,
    };
  }
}

async function extractMaterialText(material: MaterialRow, userId: string): Promise<ExtractedText> {
  if (material.type === "youtube") {
    return extractYouTubeTranscript(material.storage_path);
  }

  if (!material.storage_path) {
    throw new Error("Material file is missing.");
  }

  const supabase = createAdminClient();
  const { data, error } = await supabase.storage.from("materials").download(material.storage_path);

  if (error || !data) {
    throw new Error(error?.message ?? "Could not download material from storage.");
  }

  const buffer = Buffer.from(await data.arrayBuffer());

  if (material.type === "pdf") {
    return extractPdfText(buffer);
  }

  if (material.type === "image") {
    return extractImageText(buffer, material.storage_path, userId, material.id);
  }

  return {
    text: buffer.toString("utf8"),
  };
}

async function extractPdfText(buffer: Buffer): Promise<ExtractedText> {
  const { PDFParse } = await import("pdf-parse");
  const parser = new PDFParse({ data: buffer });

  try {
    const [info, text] = await Promise.all([
      parser.getInfo({ parsePageInfo: false }),
      parser.getText(),
    ]);

    return {
      text: text.text,
      pageCount: info.total,
    };
  } finally {
    await parser.destroy();
  }
}

async function extractImageText(buffer: Buffer, storagePath: string, userId: string, materialId: string): Promise<ExtractedText> {
  const mimeType = storagePath.toLowerCase().endsWith(".png") ? "image/png" : "image/jpeg";
  const imageUrl = `data:${mimeType};base64,${buffer.toString("base64")}`;
  const estimatedCostCents = estimateVisionCostCents();

  await assertAiBudgetAvailable(userId, "material_ocr", estimatedCostCents, 1);
  const response = await getOpenAIClient().responses.create({
    model: VISION_MODEL,
    input: [
      {
        role: "user",
        content: [
          {
            type: "input_text",
            text: "Extract all readable study text from this image. Return only the extracted text.",
          },
          {
            type: "input_image",
            image_url: imageUrl,
            detail: "auto",
          },
        ],
      },
    ],
  });

  await trackAiUsage({
    userId,
    operation: "material_ocr",
    estimatedCostCents,
    metadata: {
      materialId,
      storagePath,
    },
  });

  return {
    text: response.output_text,
  };
}

async function extractYouTubeTranscript(url: string | null): Promise<ExtractedText> {
  if (!url) {
    throw new Error("YouTube URL is missing.");
  }

  const { YoutubeTranscript } = await import("youtube-transcript");
  const transcript = await YoutubeTranscript.fetchTranscript(url);

  return {
    text: transcript.map((item) => item.text).join(" "),
  };
}

export function chunkText(input: string) {
  const normalized = input
    .replace(/\r\n/g, "\n")
    .replace(/[ \t]+/g, " ")
    .replace(/\n{3,}/g, "\n\n")
    .trim();

  if (!normalized) {
    return [];
  }

  const paragraphs = normalized.split(/\n{2,}/).map((paragraph) => paragraph.trim()).filter(Boolean);
  const chunks: string[] = [];
  let currentWords: string[] = [];

  for (const paragraph of paragraphs) {
    const words = paragraph.split(/\s+/).filter(Boolean);

    if (currentWords.length > 0 && currentWords.length + words.length > CHUNK_WORDS) {
      chunks.push(currentWords.join(" "));
      currentWords = currentWords.slice(Math.max(0, currentWords.length - CHUNK_OVERLAP_WORDS));
    }

    if (words.length > CHUNK_WORDS) {
      for (let index = 0; index < words.length; index += CHUNK_WORDS - CHUNK_OVERLAP_WORDS) {
        chunks.push(words.slice(index, index + CHUNK_WORDS).join(" "));
      }
      currentWords = words.slice(Math.max(0, words.length - CHUNK_OVERLAP_WORDS));
    } else {
      currentWords.push(...words);
    }

    if (chunks.length >= MAX_CHUNKS_PER_MATERIAL) {
      break;
    }
  }

  if (currentWords.length > 0 && chunks.length < MAX_CHUNKS_PER_MATERIAL) {
    chunks.push(currentWords.join(" "));
  }

  return chunks
    .map((chunk) => chunk.trim())
    .filter(Boolean)
    .slice(0, MAX_CHUNKS_PER_MATERIAL);
}

async function embedChunks(chunks: string[]) {
  const embeddings: number[][] = [];
  const openai = getOpenAIClient();

  for (let index = 0; index < chunks.length; index += EMBEDDING_BATCH_SIZE) {
    const batch = chunks.slice(index, index + EMBEDDING_BATCH_SIZE);
    const response = await openai.embeddings.create({
      model: EMBEDDING_MODEL,
      input: batch,
    });

    embeddings.push(...response.data.map((item) => item.embedding));
  }

  return embeddings;
}
