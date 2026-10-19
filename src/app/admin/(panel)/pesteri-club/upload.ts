"use client";

import { extensionFor, uploadAdminMedia } from "@/app/admin/_lib/upload-admin-media";

export const ACCEPTED_REGISTRU_MEDIA_TYPES =
  "image/jpeg,image/png,image/webp,image/gif,image/avif,application/pdf";

/** @deprecated */
export const ACCEPTED_FISA_TYPES = ACCEPTED_REGISTRU_MEDIA_TYPES;

export type PesteraClubUploadCategory = "fise" | "harti";

async function uploadPesteraClubPdf(file: File, objectKey: string): Promise<string> {
  const formData = new FormData();
  formData.append("file", file);
  formData.append("key", objectKey);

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

export async function uploadPesteraClubRegistruFile(
  file: File,
  category: PesteraClubUploadCategory,
): Promise<string> {
  const now = new Date();
  const base = `pesteri-club/${category}/${now.getFullYear()}/${String(now.getMonth() + 1).padStart(2, "0")}/${crypto.randomUUID()}`;

  if (file.type === "application/pdf") {
    return uploadPesteraClubPdf(file, `${base}.pdf`);
  }

  const path = `${base}.${extensionFor(file)}`;
  return uploadAdminMedia(file, path);
}

export async function uploadPesteraClubFisa(file: File) {
  return uploadPesteraClubRegistruFile(file, "fise");
}

export async function uploadPesteraClubHarta(file: File) {
  return uploadPesteraClubRegistruFile(file, "harti");
}
