import type { Tables } from "@/lib/supabase/database.types";
import { NOUTATI_LIMITS, slugifyTitlu, stripHtml } from "@/lib/noutati";

export type RaportTuraEntry = Tables<"rapoarte_tura">;

export const RAPOARTE_TURA_ADMIN_PATH = "/admin/rapoarte";

export const RAPOARTE_TURA_LIMITS = {
  nr: 99999,
  intocmit: 200,
  locul: 500,
  participanti: 4000,
  scopul: 2000,
  locCazare: 500,
  activitatiViitoare: 4000,
  echipamentUtilizat: 2000,
  echipamentViitor: 2000,
  galerie: NOUTATI_LIMITS.galerie,
} as const;

/** Slug intern, generat din numărul raportului. */
export function raportTuraSlugForNr(nr: number) {
  return slugifyTitlu(`raport-tura-${nr}`);
}

function isoDateParts(iso: string) {
  const [y, m, d] = iso.split("-").map(Number);
  return { year: y, month: m, day: d };
}

/** Afișare „18-19.04.2026” sau „18.04.2026”. */
export function raportTuraPerioadaLabel(
  entry: Pick<RaportTuraEntry, "data_inceput" | "data_sfarsit">,
) {
  const start = isoDateParts(entry.data_inceput);
  const pad = (n: number) => String(n).padStart(2, "0");
  const startLabel = `${pad(start.day)}.${pad(start.month)}.${start.year}`;

  if (!entry.data_sfarsit || entry.data_sfarsit === entry.data_inceput) {
    return startLabel;
  }

  const end = isoDateParts(entry.data_sfarsit);
  if (start.year === end.year && start.month === end.month) {
    return `${pad(start.day)}-${pad(end.day)}.${pad(end.month)}.${end.year}`;
  }

  const endLabel = `${pad(end.day)}.${pad(end.month)}.${end.year}`;
  return `${startLabel} – ${endLabel}`;
}

export function raportTuraListTitle(entry: Pick<RaportTuraEntry, "nr" | "locul">) {
  const loc = entry.locul?.trim();
  return loc ? `Raport nr. ${entry.nr} — ${loc}` : `Raport nr. ${entry.nr}`;
}

export function raportTuraExcerpt(
  entry: Pick<RaportTuraEntry, "scopul" | "activitati_derulate">,
  max = 180,
) {
  const fromHtml = stripHtml(entry.activitati_derulate ?? "");
  const flat = (entry.scopul?.trim() || fromHtml).replace(/\s+/g, " ");
  if (!flat) {
    return "";
  }
  if (flat.length <= max) {
    return flat;
  }
  const cut = flat.slice(0, max);
  const lastSpace = cut.lastIndexOf(" ");
  return `${(lastSpace > max * 0.6 ? cut.slice(0, lastSpace) : cut).trimEnd()}…`;
}
