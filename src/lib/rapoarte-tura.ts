import type { Tables } from "@/lib/supabase/database.types";
import { slugifyTitlu, stripHtml } from "@/lib/noutati";

export type RaportTuraEntry = Tables<"rapoarte_tura">;

export const RAPOARTE_TURA_ADMIN_PATH = "/admin/rapoarte";

/** Galerie unică a raportului (include eventuale imagini vechi din completare_galerie). */
function firstImageUrlInHtml(html: string): string | null {
  const match = html.match(/<img[^>]+src=["']([^"']+)["']/i);
  const url = match?.[1]?.trim();
  return url || null;
}

/** Prima imagine pentru listă: copertă → galerie → ședință → fișă → completare veche → text. */
export function raportTuraListThumbnailUrl(
  entry: Pick<
    RaportTuraEntry,
    | "imagine_coperta"
    | "galerie"
    | "galerie_sedinta"
    | "fisa_echipare"
    | "completare_galerie"
    | "activitati_derulate"
  >,
): string | null {
  const candidates = [
    entry.imagine_coperta,
    entry.galerie?.[0],
    entry.galerie_sedinta?.[0],
    entry.fisa_echipare,
    entry.completare_galerie?.[0],
    firstImageUrlInHtml(entry.activitati_derulate ?? ""),
  ];
  for (const candidate of candidates) {
    const trimmed = candidate?.trim();
    if (trimmed) {
      return trimmed;
    }
  }
  return null;
}

export function raportTuraGalerieUrls(entry: Pick<RaportTuraEntry, "galerie" | "completare_galerie">) {
  const seen = new Set<string>();
  const urls: string[] = [];
  for (const url of [...(entry.galerie ?? []), ...(entry.completare_galerie ?? [])]) {
    const trimmed = url?.trim();
    if (!trimmed || seen.has(trimmed)) {
      continue;
    }
    seen.add(trimmed);
    urls.push(trimmed);
  }
  return urls;
}

export function raportTuraCompletareGalerieUrls(
  row: Pick<{ galerie?: string[] | null }, "galerie">,
) {
  const seen = new Set<string>();
  const urls: string[] = [];
  for (const url of row.galerie ?? []) {
    const trimmed = url?.trim();
    if (!trimmed || seen.has(trimmed)) {
      continue;
    }
    seen.add(trimmed);
    urls.push(trimmed);
  }
  return urls;
}

/** Utilizatorul a salvat deja o completare (inclusiv doar galerie). */
export function raportTuraUserHasCompletareRow(
  row: { id: number } | null | undefined,
): row is { id: number } {
  return row != null;
}

export const RAPOARTE_TURA_LIMITS = {
  nume: 200,
  nr: 99999,
  intocmit: 200,
  locul: 500,
  participanti: 4000,
  scopul: 2000,
  locCazare: 500,
  activitatiViitoare: 4000,
  echipamentUtilizat: 2000,
  echipamentViitor: 2000,
  echipamentLasatInPestera: 2000,
  galerie: 12,
  /** Imagini în completarea personală a unui membru. */
  completareGalerie: 5,
  galerieSedinta: 5,
  videouriYoutube: 10,
  pesteriClub: 20,
  driveUrl: 500,
} as const;

/** Link folder Google Drive (https://drive.google.com/… sau docs.google.com). */
export function normalizeRaportDriveUrl(raw: string): string | null {
  const trimmed = raw.trim();
  if (!trimmed) {
    return null;
  }
  if (trimmed.length > RAPOARTE_TURA_LIMITS.driveUrl) {
    return null;
  }
  let url: URL;
  try {
    url = new URL(trimmed);
  } catch {
    return null;
  }
  if (url.protocol !== "https:" && url.protocol !== "http:") {
    return null;
  }
  const host = url.hostname.toLowerCase();
  if (host !== "drive.google.com" && host !== "docs.google.com") {
    return null;
  }
  return url.toString();
}

export function raportTuraDriveUrl(entry: Pick<RaportTuraEntry, "drive_url">) {
  return normalizeRaportDriveUrl(entry.drive_url ?? "");
}

/** Slug intern, generat din numărul raportului. */
export function raportTuraSlugForNr(nr: number) {
  return slugifyTitlu(`raport-tura-${nr}`);
}

function isoDateParts(iso: string) {
  const [y, m, d] = iso.split("-").map(Number);
  return { year: y, month: m, day: d };
}

const raportTuraIntocmitLaFormatter = new Intl.DateTimeFormat("ro-RO", {
  day: "numeric",
  month: "long",
  year: "numeric",
});

/** Data la care raportul a fost creat (întocmit) în sistem. */
export function raportTuraIntocmitLaLabel(iso: string) {
  return raportTuraIntocmitLaFormatter.format(new Date(iso));
}

const raportTuraUltimaModificareFormatter = new Intl.DateTimeFormat("ro-RO", {
  day: "numeric",
  month: "long",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
});

export function raportTuraUltimaModificareLabel(iso: string) {
  return raportTuraUltimaModificareFormatter.format(new Date(iso));
}

/** Număr de rapoarte (ture) grupate pe anul datei de început. */
export function raportTuraCountByYear(
  entries: Pick<RaportTuraEntry, "data_inceput">[],
): { year: number; count: number }[] {
  const counts = new Map<number, number>();

  for (const entry of entries) {
    const year = isoDateParts(entry.data_inceput).year;
    if (!Number.isFinite(year) || year <= 0) {
      continue;
    }
    counts.set(year, (counts.get(year) ?? 0) + 1);
  }

  return [...counts.entries()]
    .map(([year, count]) => ({ year, count }))
    .sort((a, b) => b.year - a.year);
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

export function raportTuraListTitle(
  entry: Pick<RaportTuraEntry, "nr" | "nume" | "locul" | "scopul" | "activitati_derulate">,
) {
  const nume = entry.nume?.trim();
  if (nume) {
    return nume;
  }
  const loc = entry.locul?.trim();
  const scop = entry.scopul?.trim();
  if (loc && scop) {
    return `${loc} — ${scop}`;
  }
  if (loc) {
    return loc;
  }
  if (scop) {
    return scop;
  }
  const excerpt = raportTuraExcerpt(entry, 80);
  if (excerpt) {
    return excerpt;
  }
  return `Raport nr. ${entry.nr}`;
}

/** Text scurt pentru coloana „Nume” din listă. */
export function raportTuraNumeList(
  entry: Pick<RaportTuraEntry, "nr" | "nume" | "locul" | "scopul" | "activitati_derulate">,
  max = 120,
) {
  const label = raportTuraListTitle(entry);
  if (label.length <= max) {
    return label;
  }
  const cut = label.slice(0, max);
  const lastSpace = cut.lastIndexOf(" ");
  return `${(lastSpace > max * 0.6 ? cut.slice(0, lastSpace) : cut).trimEnd()}…`;
}

function raportTuraExcerpt(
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
