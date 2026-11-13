"use client";

import { createBrowserClient } from "@supabase/ssr";
import type { Database } from "./database.types";
import { getSupabaseEnv } from "./env";

let client: ReturnType<typeof createBrowserClient<Database>> | undefined;

/** Client Supabase pentru browser (sesiunea vine din cookie-urile setate de server). */
export function createClient() {
  if (!client) {
    const { url, key } = getSupabaseEnv();
    client = createBrowserClient<Database>(url, key, {
      auth: {
        // Sesiunea din invite/recovery e setată explicit în ConfirmAuthClient.
        detectSessionInUrl: false,
      },
    });
  }

  return client;
}
