import "server-only";

import { createClient } from "@supabase/supabase-js";
import type { Database } from "./database.types";

/** Client cu service role — doar în Server Actions / Route Handlers. */
export function createServiceClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!url || !key) {
    throw new Error(
      "Lipsește SUPABASE_SERVICE_ROLE_KEY (Project Settings → API → service_role).",
    );
  }

  return createClient<Database>(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}
