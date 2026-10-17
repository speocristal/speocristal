"use client";

import { extensionFor, uploadAdminMedia } from "@/app/admin/_lib/upload-admin-media";

export async function uploadProfileAvatar(file: File, userId: string): Promise<string> {
  const ext = extensionFor(file);
  const path = `avatars/${userId}/${crypto.randomUUID()}.${ext}`;
  return uploadAdminMedia(file, path);
}
