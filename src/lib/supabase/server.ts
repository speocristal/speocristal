import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import type { Database } from "./database.types";
import { getSupabaseEnv } from "./env";

/**
 * Client Supabase pentru Server Components, Server Actions și Route Handlers.
 * Sesiunea este citită din cookies; scrierea cookie-urilor merge doar din
 * Server Actions / Route Handlers (în Server Components e ignorată — proxy-ul
 * se ocupă de reîmprospătarea sesiunii).
 */
export async function createClient() {
  const cookieStore = await cookies();
  const { url, key } = getSupabaseEnv();

  return createServerClient<Database>(url, key, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        try {
          cookiesToSet.forEach(({ name, value, options }) =>
            cookieStore.set(name, value, options),
          );
        } catch {
          // Apelat dintr-un Server Component: nu se pot seta cookies aici.
        }
      },
    },
  });
}
