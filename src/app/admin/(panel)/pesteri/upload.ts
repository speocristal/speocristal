"use client";

import { uploadAdminMedia, extensionFor } from "@/app/admin/_lib/upload-admin-media";

export { ACCEPTED_IMAGE_TYPES } from "@/app/admin/_lib/upload-admin-media";

/** Imagini peșteri, sub prefix `pesteri/`. */
export async function uploadPesteraImage(file: File): Promise<string> {
  const now = new Date();
  const path = `pesteri/${now.getFullYear()}/${String(now.getMonth() + 1).padStart(2, "0")}/${crypto.randomUUID()}.${extensionFor(file)}`;
  return uploadAdminMedia(file, path);
}
