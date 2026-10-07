import "server-only";

import { NOUTATI_BUCKET } from "@/lib/noutati";
import { createClient } from "@/lib/supabase/server";
import { assertValidObjectKey } from "@/lib/media-object-key";

/** Încarcă imagine optimizată în Supabase Storage (sesiune admin din cookie-uri). */
export async function putSupabasePublicImage(
  key: string,
  body: Uint8Array,
  contentType: string,
): Promise<string> {
  const objectKey = assertValidObjectKey(key);
  const supabase = await createClient();
  const { error } = await supabase.storage.from(NOUTATI_BUCKET).upload(objectKey, body, {
    contentType,
    cacheControl: "31536000",
    upsert: false,
  });

  if (error) {
    throw new Error(`Nu s-a putut încărca în Storage: ${error.message}`);
  }

  return supabase.storage.from(NOUTATI_BUCKET).getPublicUrl(objectKey).data.publicUrl;
}
