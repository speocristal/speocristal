import "server-only";

import { createClient } from "@supabase/supabase-js";
import type { Database } from "./database.types";
import { getSupabaseEnv } from "./env";

/**
 * Client Supabase (rol `anon`) pentru citirile publice, FĂRĂ `cookies()`.
 *
 * `createClient` din `./server` citește cookies, ceea ce face orice pagină care îl
 * apelează dinamică (HTML `no-store`, fără ISR, TTFB mare, fără bfcache). Paginile
 * publice folosesc clientul acesta ca să poată fi prerandate și regenerate prin
 * `revalidate` / `revalidatePath`. Folosește-l doar pentru date pe care RLS le
 * expune oricui; scrierile și datele de admin rămân pe clientul cu sesiune.
 */
export function createPublicClient() {
  const { url, key } = getSupabaseEnv();

  return createClient<Database>(url, key, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
      detectSessionInUrl: false,
    },
  });
}
