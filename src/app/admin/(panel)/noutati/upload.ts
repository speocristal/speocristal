"use client";

import {
  ACCEPTED_IMAGE_TYPES,
  extensionFor,
  MAX_IMAGE_BYTES,
  uploadAdminMedia,
} from "@/app/admin/_lib/upload-admin-media";

export { ACCEPTED_IMAGE_TYPES, extensionFor, MAX_IMAGE_BYTES };

/** Încarcă o imagine (noutăți) și întoarce URL-ul public. */
export async function uploadNoutateImage(file: File): Promise<string> {
  const now = new Date();
  const path = `${now.getFullYear()}/${String(now.getMonth() + 1).padStart(2, "0")}/${crypto.randomUUID()}.${extensionFor(file)}`;
  return uploadAdminMedia(file, path);
}
