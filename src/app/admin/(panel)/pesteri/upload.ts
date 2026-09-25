"use client";

import { PESTERI_BUCKET } from "@/lib/pesteri";
import { createClient } from "@/lib/supabase/client";
import { extensionFor, MAX_IMAGE_BYTES } from "@/app/admin/(panel)/noutati/upload";

export { ACCEPTED_IMAGE_TYPES } from "@/app/admin/(panel)/noutati/upload";

/** Imagini peșteri în bucket public, sub prefix `pesteri/`. */
export async function uploadPesteraImage(file: File): Promise<string> {
  if (!file.type.startsWith("image/")) {
    throw new Error(`„${file.name}” nu este o imagine.`);
  }
  if (file.size > MAX_IMAGE_BYTES) {
    throw new Error(`„${file.name}” depășește 10 MB.`);
  }

  const supabase = createClient();
  const now = new Date();
  const path = `pesteri/${now.getFullYear()}/${String(now.getMonth() + 1).padStart(2, "0")}/${crypto.randomUUID()}.${extensionFor(file)}`;

  const { error } = await supabase.storage
    .from(PESTERI_BUCKET)
    .upload(path, file, { contentType: file.type, cacheControl: "31536000" });

  if (error) {
    throw new Error(`Nu s-a putut încărca „${file.name}”: ${error.message}`);
  }

  return supabase.storage.from(PESTERI_BUCKET).getPublicUrl(path).data.publicUrl;
}
