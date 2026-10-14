import type { Tables } from "@/lib/supabase/database.types";

export type IstorieEntry = Tables<"istorie_club">;

export const ISTORIE_PUBLIC_PATH = "/istorie";
export const ISTORIE_ADMIN_PATH = "/admin/istorie";
export const ISTORIE_ADMIN_DESCRIERE_PATH = "/admin/istorie/descriere";

/** Denumire publică a paginii /istorie (slug-ul rămâne `istorie`). */
export const ISTORIE_PAGE_TITLE = "Despre noi";

export type IstorieSectiuneIntroRow = Tables<"istorie_sectiune_intro">;

export const ISTORIE_INTRO_LIMITS = {
  eticheta: 120,
  titlu: 160,
} as const;

const ISTORIE_INTRO_DEFAULTS: Pick<IstorieSectiuneIntroRow, "eticheta" | "titlu" | "continut"> = {
  eticheta: "Din istoria clubului",
  titlu: "O poveste subterană",
  continut:
    "<p>De-a lungul anilor, am explorat și cartat peșteri, am documentat descoperiri și am transmis mai departe experiența noastră. Cronologia de mai jos adună o parte dintre activitățile și întâmplările din istoria clubului.</p>",
};

export function mergeIstorieIntro(
  row: IstorieSectiuneIntroRow | null,
): IstorieSectiuneIntroRow {
  if (!row) {
    return { id: 1, updated_at: "", ...ISTORIE_INTRO_DEFAULTS };
  }
  return row;
}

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
