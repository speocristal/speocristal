/** URL public servit vizitatorilor (R2 custom domain sau r2.dev), fără slash final. */
export function getMediaPublicBaseUrl(): string | null {
  const raw = process.env.NEXT_PUBLIC_MEDIA_URL?.trim();
  if (!raw) {
    return null;
  }
  return raw.replace(/\/$/, "");
}

/** Endpoint S3-compatible pentru API R2 (upload). */
export function getR2S3ApiEndpoint(): string | undefined {
  const raw = process.env.R2_S3_API_ENDPOINT?.trim();
  return raw || undefined;
}

export function isR2MediaConfigured() {
  return Boolean(
    getMediaPublicBaseUrl() &&
      process.env.R2_BUCKET_NAME?.trim() &&
      process.env.R2_ACCESS_KEY_ID?.trim() &&
      process.env.R2_SECRET_ACCESS_KEY?.trim() &&
      process.env.R2_REGION?.trim() &&
      getR2S3ApiEndpoint(),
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

/** URL pe domeniul media configurat (`NEXT_PUBLIC_MEDIA_URL`). */
export function isPublicMediaImageUrl(value: string) {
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

/** Imagini pe R2 (media configurată) sau HTTPS extern (ex. logo partener). */
export function isAllowedPublicImageUrl(value: string) {
  return isPublicMediaImageUrl(value) || isHttpsImageUrl(value);
}

/** Fișier pe domeniul media (imagine sau PDF). */
export function isAllowedPublicMediaFileUrl(value: string) {
  return isPublicMediaImageUrl(value);
}

/** Pentru Next/Image — URL pe domeniul media configurat. */
export function isOptimizableMediaImageUrl(value: string) {
  return isPublicMediaImageUrl(value);
}
