/** Verifică URL public din bucket-ul Supabase Storage (ex. noutati). */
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

/** Storage propriu sau HTTPS extern (ex. Wikimedia din seed-uri vechi). */
export function isAllowedPublicImageUrl(value: string, bucket: string) {
  return isPublicStorageImageUrl(value, bucket) || isHttpsImageUrl(value);
}

function isHttpsImageUrl(value: string) {
  try {
    const url = new URL(value);
    return url.protocol === "https:";
  } catch {
    return false;
  }
}
