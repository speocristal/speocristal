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

/** Încarcă o imagine în bucket-ul `noutati` și întoarce URL-ul public. */
export async function uploadNoutateImage(file: File): Promise<string> {
  if (!file.type.startsWith("image/")) {
    throw new Error(`„${file.name}” nu este o imagine.`);
  }
  if (file.size > MAX_IMAGE_BYTES) {
    throw new Error(`„${file.name}” depășește 10 MB.`);
  }

  const supabase = createClient();
  const now = new Date();
  const path = `${now.getFullYear()}/${String(now.getMonth() + 1).padStart(2, "0")}/${crypto.randomUUID()}.${extensionFor(file)}`;

  const { error } = await supabase.storage
    .from(NOUTATI_BUCKET)
    .upload(path, file, { contentType: file.type, cacheControl: "31536000" });

  if (error) {
    throw new Error(`Nu s-a putut încărca „${file.name}”: ${error.message}`);
  }

  return supabase.storage.from(NOUTATI_BUCKET).getPublicUrl(path).data.publicUrl;
}
