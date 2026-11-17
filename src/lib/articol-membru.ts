import type { Tables } from "@/lib/supabase/database.types";

export type ArticolMembruEntry = Tables<"articole_membru">;

export const ARTICOLE_MEMBRU_ADMIN_PATH = "/admin/articole";

export const ARTICOLE_MEMBRU_LIMITS = {
  titlu: 200,
  intocmit: 200,
  referinteText: 4000,
  galerie: 15,
  videouriYoutube: 10,
  pesteriClub: 20,
} as const;

const dataFormatter = new Intl.DateTimeFormat("ro-RO", {
  day: "numeric",
  month: "long",
  year: "numeric",
});

export function articolMembruDataLabel(iso: string) {
  return dataFormatter.format(new Date(`${iso}T12:00:00`));
}

export function articolMembruListTitle(entry: Pick<ArticolMembruEntry, "titlu" | "intocmit" | "data_articol">) {
  const titlu = entry.titlu.trim();
  if (titlu) {
    return titlu;
  }
  return `${entry.intocmit.trim()} · ${articolMembruDataLabel(entry.data_articol)}`;
}

/** Rânduri non-goale din câmpul referințe text. */
export function articolMembruReferinteLines(text: string) {
  return text
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);
}

export function articolMembruThumbnailUrl(entry: Pick<ArticolMembruEntry, "galerie" | "continut">) {
  const fromGalerie = entry.galerie?.find((url) => url?.trim())?.trim();
  if (fromGalerie) {
    return fromGalerie;
  }
  const match = entry.continut.match(/<img[^>]+src=["']([^"']+)["']/i);
  return match?.[1]?.trim() || null;
}