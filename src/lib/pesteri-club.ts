import type { Tables } from "@/lib/supabase/database.types";
import { slugifyTitlu } from "@/lib/noutati";

export type PesteraClubEntry = Tables<"pesteri_club">;

export const PESTERI_CLUB_ADMIN_PATH = "/admin/pesteri-club";

export const PESTERI_CLUB_LIMITS = {
  nume: 200,
} as const;

export function pesteraClubSlugForNume(nume: string) {
  return slugifyTitlu(nume) || "pestera";
}

export function pesteraClubListTitle(entry: Pick<PesteraClubEntry, "nume">) {
  return entry.nume.trim() || "Peșteră";
}
