import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import {
  MAX_UPLOAD_BYTES,
  getMaterialTypeFromFile,
  sanitizeFileName,
} from "@/services/material-processing";
import type { MaterialType } from "@/types/database";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

interface UploadResponse {
  materialId: string;
  status: "pending" | "processing" | "ready" | "error";
  errorMessage?: string;
  chunks?: number;
  pageCount?: number;
}

export async function POST(request: Request) {
  const supabase = await createClient();
  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError || !user) {
    return NextResponse.json({ error: "You must be signed in to upload materials." }, { status: 401 });
  }

  const formData = await request.formData();
  const mode = String(formData.get("mode") ?? "file");
  const titleInput = String(formData.get("title") ?? "").trim();

  try {
    const payload = await buildMaterialPayload(formData, mode, user.id, titleInput);

    const { data: material, error: insertError } = await supabase
      .from("materials")
      .insert({
        user_id: user.id,
        title: payload.title,
        type: payload.type,
        storage_path: payload.storagePath,
        status: "pending",
        error_message: null,
      })
      .select("id,status")
      .single();

    if (insertError || !material) {
      throw new Error(insertError?.message ?? "Could not create the material record.");
    }

    const response: UploadResponse = {
      materialId: material.id,
      status: "pending",
    };

    return NextResponse.json(response);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Upload failed.";

    return NextResponse.json({ error: message }, { status: 400 });
  }
}

async function buildMaterialPayload(
  formData: FormData,
  mode: string,
  userId: string,
  titleInput: string,
) {
  if (mode === "text") {
    const text = String(formData.get("text") ?? "").trim();

    if (!text) {
      throw new Error("Paste some text before uploading.");
    }

    if (new Blob([text]).size > MAX_UPLOAD_BYTES) {
      throw new Error("Text uploads must be under 10MB.");
    }

    const title = titleInput || "Pasted notes";
    const storagePath = await uploadTextFile(userId, `${title}.txt`, text);

    return {
      title,
      type: "text" as MaterialType,
      storagePath,
    };
  }

  if (mode === "youtube") {
    const url = String(formData.get("youtubeUrl") ?? "").trim();

    if (!isYouTubeUrl(url)) {
      throw new Error("Paste a valid YouTube URL.");
    }

    return {
      title: titleInput || "YouTube transcript",
      type: "youtube" as MaterialType,
      storagePath: url,
    };
  }

  const file = formData.get("file");

  if (!(file instanceof File)) {
    throw new Error("Choose a PDF, TXT, Markdown, PNG, JPG, or JPEG file.");
  }

  if (file.size > MAX_UPLOAD_BYTES) {
    throw new Error("Files must be under 10MB.");
  }

  const type = getMaterialTypeFromFile(file.name, file.type);

  if (!type) {
    throw new Error("Unsupported format. Upload PDF, TXT, Markdown, PNG, JPG, or JPEG.");
  }

  const storagePath = await uploadFile(userId, file);

  return {
    title: titleInput || file.name,
    type,
    storagePath,
  };
}

async function uploadTextFile(userId: string, fileName: string, text: string) {
  const file = new File([text], fileName, { type: "text/plain" });

  return uploadFile(userId, file);
}

async function uploadFile(userId: string, file: File) {
  const supabase = await createClient();
  const safeName = sanitizeFileName(file.name) || "material.txt";
  const storagePath = `materials/${userId}/${crypto.randomUUID()}-${safeName}`;
  const { error } = await supabase.storage.from("materials").upload(storagePath, file, {
    contentType: file.type || "application/octet-stream",
    upsert: false,
  });

  if (error) {
    throw new Error(error.message);
  }

  return storagePath;
}

function isYouTubeUrl(url: string) {
  if (!url) {
    return false;
  }

  try {
    const parsed = new URL(url);
    return ["youtube.com", "www.youtube.com", "youtu.be", "m.youtube.com"].includes(parsed.hostname);
  } catch {
    return false;
  }
}
