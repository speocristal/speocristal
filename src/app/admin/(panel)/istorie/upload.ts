"use client";

import { NOUTATI_BUCKET } from "@/lib/noutati";
import { createClient } from "@/lib/supabase/client";
import { extensionFor, MAX_IMAGE_BYTES } from "@/app/admin/(panel)/noutati/upload";

/** Imagini istorie în același bucket public, sub prefix `istorie/`. */
export async function uploadIstorieImage(file: File): Promise<string> {
  if (!file.type.startsWith("image/")) {
    throw new Error(`„${file.name}” nu este o imagine.`);
  }
  if (file.size > MAX_IMAGE_BYTES) {
    throw new Error(`„${file.name}” depășește 10 MB.`);
  }

  const supabase = createClient();
  const now = new Date();
  const path = `istorie/${now.getFullYear()}/${String(now.getMonth() + 1).padStart(2, "0")}/${crypto.randomUUID()}.${extensionFor(file)}`;

  const { error } = await supabase.storage
    .from(NOUTATI_BUCKET)
    .upload(path, file, { contentType: file.type, cacheControl: "31536000" });

  if (error) {
    throw new Error(`Nu s-a putut încărca „${file.name}”: ${error.message}`);
  }

  return supabase.storage.from(NOUTATI_BUCKET).getPublicUrl(path).data.publicUrl;
}
