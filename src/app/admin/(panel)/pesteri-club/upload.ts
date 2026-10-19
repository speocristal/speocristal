"use client";

import { extensionFor, uploadAdminMedia } from "@/app/admin/_lib/upload-admin-media";

export const ACCEPTED_FISA_TYPES =
  "image/jpeg,image/png,image/webp,image/gif,image/avif,application/pdf";

export async function uploadPesteraClubFisa(file: File): Promise<string> {
  const now = new Date();
  const base = `pesteri-club/${now.getFullYear()}/${String(now.getMonth() + 1).padStart(2, "0")}/${crypto.randomUUID()}`;

  if (file.type === "application/pdf") {
    const formData = new FormData();
    formData.append("file", file);
    formData.append("key", `${base}.pdf`);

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

  const path = `${base}.${extensionFor(file)}`;
  return uploadAdminMedia(file, path);
}
