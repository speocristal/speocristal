import { NOUTATI_BUCKET } from "@/lib/noutati";

/** URL public de bază pentru fișiere S3 (fără slash final). Ex.: https://bucket.s3.eu-central-1.amazonaws.com */
export function getMediaPublicBaseUrl(): string | null {
  const raw = process.env.NEXT_PUBLIC_MEDIA_URL?.trim();
  if (!raw) {
    return null;
  }
  return raw.replace(/\/$/, "");
}

export function isS3MediaConfigured() {
  return Boolean(
    getMediaPublicBaseUrl() &&
      process.env.AWS_S3_BUCKET_NAME?.trim() &&
      process.env.AWS_ACCESS_KEY_ID?.trim() &&
      process.env.AWS_SECRET_ACCESS_KEY?.trim() &&
      process.env.AWS_REGION?.trim(),
  );
}

export function buildMediaPublicUrl(objectKey: string) {
  const base = getMediaPublicBaseUrl();
  if (!base) {
    throw new Error("NEXT_PUBLIC_MEDIA_URL lipsește.");
  }
  const key = objectKey.replace(/^\/+/, "");
  return `${base}/${key.split("/").map(encodeURIComponent).join("/")}`;
}

/** Verifică URL public din bucket-ul Supabase Storage (legacy). */
export function isPublicStorageImageUrl(value: string, bucket: string) {
  try {
    const url = new URL(value);
    const base = new URL(process.env.NEXT_PUBLIC_SUPABASE_URL ?? "");
    return (
      url.protocol === "https:" &&
      url.host === base.host &&
      url.pathname.startsWith(`/storage/v1/object/public/${bucket}/`)
    );
  } catch {
    return false;
  }
}

export function isS3MediaImageUrl(value: string) {
  const base = getMediaPublicBaseUrl();
  if (!base) {
    return false;
  }
  try {
    const url = new URL(value);
    const expected = new URL(base);
    return url.protocol === "https:" && url.host === expected.host && url.pathname.length > 1;
  } catch {
    return false;
  }
}

function isHttpsImageUrl(value: string) {
  try {
    const url = new URL(value);
    return url.protocol === "https:";
  } catch {
    return false;
  }
}

/** Storage S3, Supabase (legacy) sau HTTPS extern. */
export function isAllowedPublicImageUrl(value: string, bucket = NOUTATI_BUCKET) {
  return (
    isS3MediaImageUrl(value) ||
    isPublicStorageImageUrl(value, bucket) ||
    isHttpsImageUrl(value)
  );
}

/** Pentru Next/Image — URL optimizabil dacă e pe domeniul media configurat. */
export function isOptimizableMediaImageUrl(value: string) {
  return isS3MediaImageUrl(value) || isPublicStorageImageUrl(value, NOUTATI_BUCKET);
}
