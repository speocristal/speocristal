"use client";

import { NOUTATI_BUCKET } from "@/lib/noutati";
import { createClient } from "@/lib/supabase/client";

export const MAX_IMAGE_BYTES = 10 * 1024 * 1024;
export const ACCEPTED_IMAGE_TYPES = "image/jpeg,image/png,image/webp,image/gif,image/avif";

export function extensionFor(file: File) {
  const fromName = file.name.split(".").pop()?.toLowerCase();
  if (fromName && /^[a-z0-9]{2,5}$/.test(fromName)) {
    return fromName === "jpeg" ? "jpg" : fromName;
  }
  return file.type.split("/")[1] ?? "bin";
}

export function validateAdminImageFile(file: File) {
  if (!file.type.startsWith("image/")) {
    throw new Error(`„${file.name}” nu este o imagine.`);
  }
  if (file.size > MAX_IMAGE_BYTES) {
    throw new Error(`„${file.name}” depășește 10 MB.`);
  }
}

function useS3UploadFromBrowser() {
  return Boolean(process.env.NEXT_PUBLIC_MEDIA_URL?.trim());
}

async function uploadViaS3Api(file: File, objectKey: string): Promise<string> {
  const formData = new FormData();
  formData.append("file", file);
  formData.append("key", objectKey);

  const res = await fetch("/api/admin/media/upload", {
    method: "POST",
    body: formData,
  });

  const payload = (await res.json().catch(() => null)) as { url?: string; error?: string } | null;
  if (!res.ok || !payload?.url) {
    throw new Error(payload?.error ?? `Nu s-a putut încărca „${file.name}”.`);
  }
  return payload.url;
}

async function uploadViaSupabase(file: File, objectKey: string): Promise<string> {
  const supabase = createClient();
  const { error } = await supabase.storage
    .from(NOUTATI_BUCKET)
    .upload(objectKey, file, { contentType: file.type, cacheControl: "31536000" });

  if (error) {
    throw new Error(`Nu s-a putut încărca „${file.name}”: ${error.message}`);
  }

  return supabase.storage.from(NOUTATI_BUCKET).getPublicUrl(objectKey).data.publicUrl;
}

/** Încarcă imagine admin → S3 (dacă e configurat) sau Supabase Storage. */
export async function uploadAdminMedia(file: File, objectKey: string): Promise<string> {
  validateAdminImageFile(file);
  if (useS3UploadFromBrowser()) {
    return uploadViaS3Api(file, objectKey);
  }
  return uploadViaSupabase(file, objectKey);
}
