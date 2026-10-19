import type { Tables } from "@/lib/supabase/database.types";
import { slugifyTitlu } from "@/lib/noutati";

export type PesteraClubEntry = Tables<"pesteri_club">;

export const PESTERI_CLUB_ADMIN_PATH = "/admin/pesteri-club";

export const PESTERI_CLUB_LIMITS = {
  nume: 200,
  fisaEchipare: 12,
  harta: 12,
} as const;

/** Link Google Maps pentru coordonate WGS84. */
export function pesteraClubGoogleMapsUrl(lat: number, lng: number) {
  return `https://www.google.com/maps?q=${encodeURIComponent(`${lat},${lng}`)}`;
}

export function pesteraClubHasGps(
  entry: Pick<PesteraClubEntry, "latitudine" | "longitudine">,
): entry is Pick<PesteraClubEntry, "latitudine" | "longitudine"> & {
  latitudine: number;
  longitudine: number;
} {
  return entry.latitudine != null && entry.longitudine != null;
}

export function pesteraClubSlugForNume(nume: string) {
  return slugifyTitlu(nume) || "pestera";
}

export function pesteraClubListTitle(entry: Pick<PesteraClubEntry, "nume">) {
  return entry.nume.trim() || "Peșteră";
}

function normalizePesteraClubSearch(value: string) {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();
}

export function pesteraClubEntryMatchesSearch(
  entry: Pick<PesteraClubEntry, "nume" | "slug">,
  query: string,
) {
  const q = normalizePesteraClubSearch(query);
  if (!q) {
    return true;
  }
  return (
    normalizePesteraClubSearch(entry.nume).includes(q) ||
    normalizePesteraClubSearch(entry.slug).includes(q)
  );
}
