import type { Tables } from "@/lib/supabase/database.types";
import { NOUTATE_SLUG_RE, slugifyTitlu, stripHtml } from "@/lib/noutati";

export type EvenimentEntry = Tables<"evenimente">;

export const EVENIMENTE_PUBLIC_PATH = "/evenimente";
export const EVENIMENTE_ADMIN_PATH = "/admin/evenimente";

export const EVENIMENTE_STORAGE_PREFIX = "evenimente";

export const EVENIMENTE_LIMITS = {
  titlu: 200,
  slug: 80,
  locatie: 200,
  rezumat: 400,
} as const;

export { NOUTATE_SLUG_RE as EVENIMENT_SLUG_RE, slugifyTitlu };

export function evenimentPublicPath(slugOrEntry: string | Pick<EvenimentEntry, "slug">) {
  const slug = typeof slugOrEntry === "string" ? slugOrEntry : slugOrEntry.slug;
  return `${EVENIMENTE_PUBLIC_PATH}/${slug}`;
}

export function evenimentCover(entry: Pick<EvenimentEntry, "imagine_coperta">) {
  return entry.imagine_coperta || null;
}

export function evenimentExcerpt(
  entry: Pick<EvenimentEntry, "rezumat" | "descriere">,
  max = 180,
) {
  const flat = (entry.rezumat?.trim() || stripHtml(entry.descriere)).replace(/\s+/g, " ").trim();
  if (flat.length <= max) {
    return flat;
  }
  const cut = flat.slice(0, max);
  const lastSpace = cut.lastIndexOf(" ");
  return `${(lastSpace > max * 0.6 ? cut.slice(0, lastSpace) : cut).trimEnd()}…`;
}

const dateFormatter = new Intl.DateTimeFormat("ro-RO", {
  day: "numeric",
  month: "long",
  year: "numeric",
});

const timeFormatter = new Intl.DateTimeFormat("ro-RO", {
  hour: "2-digit",
  minute: "2-digit",
});

const shortDateFormatter = new Intl.DateTimeFormat("ro-RO", {
  day: "numeric",
  month: "short",
  year: "numeric",
});

/** ISO local pentru sortare (fără fus — orele sunt „ora României”). */
export function evenimentStartSortKey(entry: Pick<EvenimentEntry, "data_inceput" | "ora_inceput">) {
  return `${entry.data_inceput}T${entry.ora_inceput}`;
}

export function evenimentStartDate(entry: Pick<EvenimentEntry, "data_inceput" | "ora_inceput">) {
  const [y, m, d] = entry.data_inceput.split("-").map(Number);
  const [hh, mm] = entry.ora_inceput.slice(0, 5).split(":").map(Number);
  return new Date(y, m - 1, d, hh, mm, 0, 0);
}

function startOfTodayLocal() {
  const now = new Date();
  return new Date(now.getFullYear(), now.getMonth(), now.getDate());
}

export function evenimentEsteViitor(entry: EvenimentEntry) {
  return evenimentStartDate(entry).getTime() >= startOfTodayLocal().getTime();
}

export function partitionEvenimente(entries: EvenimentEntry[]) {
  const upcoming: EvenimentEntry[] = [];
  const past: EvenimentEntry[] = [];
  for (const entry of entries) {
    if (evenimentEsteViitor(entry)) {
      upcoming.push(entry);
    } else {
      past.push(entry);
    }
  }
  upcoming.sort(
    (a, b) => evenimentStartSortKey(a).localeCompare(evenimentStartSortKey(b)),
  );
  past.sort((a, b) => evenimentStartSortKey(b).localeCompare(evenimentStartSortKey(a)));
  return { upcoming, past };
}

export function formatEvenimentData(entry: Pick<EvenimentEntry, "data_inceput">) {
  const [y, m, d] = entry.data_inceput.split("-").map(Number);
  return dateFormatter.format(new Date(y, m - 1, d));
}

export function formatEvenimentDataScurta(entry: Pick<EvenimentEntry, "data_inceput">) {
  const [y, m, d] = entry.data_inceput.split("-").map(Number);
  return shortDateFormatter.format(new Date(y, m - 1, d));
}

export function formatEvenimentOra(ora: string) {
  const [hh, mm] = ora.slice(0, 5).split(":").map(Number);
  return timeFormatter.format(new Date(2000, 0, 1, hh, mm));
}

/** Interval afișat pe card (ex. 12 oct. 2026 · 10:00 – 14:00). */
export function formatEvenimentInterval(entry: EvenimentEntry) {
  const startDate = formatEvenimentData(entry);
  const startTime = formatEvenimentOra(entry.ora_inceput);
  if (!entry.data_sfarsit) {
    return `${startDate} · ${startTime}`;
  }
  const endDate = formatEvenimentData({ data_inceput: entry.data_sfarsit });
  const endTime = entry.ora_sfarsit ? formatEvenimentOra(entry.ora_sfarsit) : null;
  if (entry.data_sfarsit === entry.data_inceput) {
    return endTime ? `${startDate} · ${startTime} – ${endTime}` : `${startDate} · ${startTime}`;
  }
  return endTime
    ? `${startDate} · ${startTime} – ${endDate} · ${endTime}`
    : `${startDate} – ${endDate} · ${startTime}`;
}
