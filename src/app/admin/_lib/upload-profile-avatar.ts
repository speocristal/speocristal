"use client";

import { extensionFor, uploadAdminMedia } from "@/app/admin/_lib/upload-admin-media";

export async function uploadProfileAvatar(file: File, userId: string): Promise<string> {
  const path = `avatars/${userId}/profile.${extensionFor(file)}`;
  return uploadAdminMedia(file, path);
}
