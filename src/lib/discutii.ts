import type { Tables } from "@/lib/supabase/database.types";

export type DiscutieTema = Tables<"discutii_teme">;
export type DiscutieComentariu = Tables<"discutii_comentarii">;

export const DISCUTII_ADMIN_PATH = "/admin/discutii";

export const DISCUTII_LIMITS = {
  titlu: 200,
  descriere: 4000,
  comentariu: 2000,
} as const;

export function discutieTemaTitluTrim(entry: Pick<DiscutieTema, "titlu">) {
  return entry.titlu.trim();
}