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
