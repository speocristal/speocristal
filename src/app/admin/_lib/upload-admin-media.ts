"use client";

export const MAX_IMAGE_BYTES = 10 * 1024 * 1024;
export const ACCEPTED_IMAGE_TYPES = "image/jpeg,image/png,image/webp,image/gif,image/avif";

export function extensionFor(file: File) {
  const fromName = file.name.split(".").pop()?.toLowerCase();
  if (fromName && /^[a-z0-9]{2,5}$/.test(fromName)) {
    return fromName === "jpeg" ? "jpg" : fromName;
  }
  return file.type.split("/")[1] ?? "bin";
}

export function validateAdminImageFile(file: File) {
  if (!file.type.startsWith("image/")) {
    throw new Error(`„${file.name}” nu este o imagine.`);
  }
  if (file.size > MAX_IMAGE_BYTES) {
    throw new Error(`„${file.name}” depășește 10 MB.`);
  }
}

/** Încarcă prin API (WebP; avatare 64×64, galerii max 1920px lățime) → Cloudflare R2. */
export async function uploadAdminMedia(file: File, objectKey: string): Promise<string> {
  validateAdminImageFile(file);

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
