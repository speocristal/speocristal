import type { Tables } from "@/lib/supabase/database.types";

export type IstorieEntry = Tables<"istorie_club">;

export const ISTORIE_PUBLIC_PATH = "/istorie";
export const ISTORIE_ADMIN_PATH = "/admin/istorie";

/** Denumire publică a paginii /istorie (slug-ul rămâne `istorie`). */
export const ISTORIE_PAGE_TITLE = "Despre noi";

export const ISTORIE_LIMITS = {
  galerie: 30,
} as const;

export function formatAn(an: number, anSfarsit: number | null) {
  return anSfarsit ? `${an}–${anSfarsit}` : String(an);
}

function looksLikeArticolHtml(text: string) {
  return /<[a-z][\s\S]*>/i.test(text.trim());
}

/** Convertește text simplu vechi în HTML pentru editor / afișare. */
export function istorieDescriereAsHtml(text: string) {
  const trimmed = text.trim();
  if (!trimmed) {
    return "";
  }
  if (looksLikeArticolHtml(trimmed)) {
    return trimmed;
  }
  const escape = (value: string) =>
    value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  return trimmed
    .split(/\n\n+/)
    .filter((block) => block.length > 0)
    .map((block) => `<p>${escape(block).replace(/\n/g, "<br>")}</p>`)
    .join("");
}
