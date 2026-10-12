"use client";

import { extensionFor, uploadAdminMedia } from "@/app/admin/_lib/upload-admin-media";

export { ACCEPTED_IMAGE_TYPES } from "@/app/admin/_lib/upload-admin-media";

export async function uploadRaportTuraImage(file: File): Promise<string> {
  const now = new Date();
  const path = `rapoarte-tura/${now.getFullYear()}/${String(now.getMonth() + 1).padStart(2, "0")}/${crypto.randomUUID()}.${extensionFor(file)}`;
  return uploadAdminMedia(file, path);
}
