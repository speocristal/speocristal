import "server-only";

import type { AdminRole } from "@/lib/admin/auth";
import { createClient } from "@/lib/supabase/server";

/** Email (lower) → rol panou, pentru afișare în lista membri. */
export async function getAdminPanelRolesByEmail(): Promise<
  Record<string, AdminRole>
> {
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("admins_roluri_pentru_lista_membri");

  if (error) {
    throw error;
  }

  const map: Record<string, AdminRole> = {};
  for (const row of data ?? []) {
    const email = row.email?.toLowerCase();
    if (!email) {
      continue;
    }
    map[email] = row.role === "editor" ? "editor" : "admin";
  }
  return map;
}
