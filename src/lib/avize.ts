import type { Tables } from "@/lib/supabase/database.types";

export type AvizCavitate = Tables<"avize_cavitati">;
export type AvizAn = Tables<"avize_ani">;

export const AVIZE_ADMIN_PATH = "/admin/avize";

export const AVIZE_AN_MIN = 2000;
export const AVIZE_AN_MAX = 2100;
export const AVIZE_AN_DEFAULT = 2026;

export function avizeListHref(an: number) {
  return `${AVIZE_ADMIN_PATH}?an=${an}`;
}

export function avizeNouHref(an: number) {
  return `${AVIZE_ADMIN_PATH}/nou?an=${an}`;
}

function normalizeAvizSearch(value: string) {
  return value
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .toLowerCase()
    .trim();
}

export function avizCavitateMatchesSearch(
  entry: Pick<AvizCavitate, "denumire_cavitate">,
  query: string,
) {
  const q = normalizeAvizSearch(query);
  if (!q) {
    return true;
  }
  return normalizeAvizSearch(entry.denumire_cavitate).includes(q);
}

export function parseAvizAnParam(raw: string | undefined): number | null {
  if (!raw?.trim()) {
    return null;
  }
  const an = Number(raw);
  if (!Number.isInteger(an) || an < AVIZE_AN_MIN || an > AVIZE_AN_MAX) {
    return null;
  }
  return an;
}

export function resolveAvizListAn(requested: number | null, years: number[]): number {
  if (requested != null && years.includes(requested)) {
    return requested;
  }
  if (years.includes(AVIZE_AN_DEFAULT)) {
    return AVIZE_AN_DEFAULT;
  }
  return years[0] ?? AVIZE_AN_DEFAULT;
}