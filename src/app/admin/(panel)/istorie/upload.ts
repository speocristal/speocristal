"use client";

import { uploadAdminMedia, extensionFor } from "@/app/admin/_lib/upload-admin-media";

/** Imagini istorie, sub prefix `istorie/`. */
export async function uploadIstorieImage(file: File): Promise<string> {
  const now = new Date();
  const path = `istorie/${now.getFullYear()}/${String(now.getMonth() + 1).padStart(2, "0")}/${crypto.randomUUID()}.${extensionFor(file)}`;
  return uploadAdminMedia(file, path);
}
