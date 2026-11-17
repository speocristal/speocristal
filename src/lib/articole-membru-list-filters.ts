import type { ArticolMembruEntry } from "@/lib/articol-membru";
import type { PesteraClubLinkSummary } from "@/lib/articol-membru-pesteri-club-data";
import {
  collectIntocmitFilterOptions,
  intocmitLabelKeys,
} from "@/lib/rapoarte-tura-list-filters";

export type ArticoleMembruListFilters = {
  years: string[];
  pesteraIds: string[];
  intocmitKeys: string[];
};

export function defaultArticoleMembruListFilters(
  referenceDate: Date = new Date(),
): ArticoleMembruListFilters {
  return {
    years: [String(referenceDate.getFullYear())],
    pesteraIds: [],
    intocmitKeys: [],
  };
}

export function articolMembruEntryYear(entry: Pick<ArticolMembruEntry, "data_articol">): number {
  const [y] = entry.data_articol.split("-").map(Number);
  return y;
}

export function collectArticolMembruFilterYears(
  entries: Pick<ArticolMembruEntry, "data_articol">[],
): number[] {
  const years = new Set<number>();
  for (const entry of entries) {
    const year = articolMembruEntryYear(entry);
    if (Number.isFinite(year) && year > 0) {
      years.add(year);
    }
  }
  return [...years].sort((a, b) => b - a);
}

export { collectIntocmitFilterOptions };

function articolMatchesIntocmitFilter(
  entry: Pick<ArticolMembruEntry, "intocmit">,
  selectedKeys: string[],
): boolean {
  if (selectedKeys.length === 0) {
    return true;
  }
  const entryKeys = intocmitLabelKeys(entry.intocmit ?? "");
  return selectedKeys.some((key) => entryKeys.has(key));
}

export function collectPesteraFilterOptionsFromArticole(
  pesteriByArticol: Map<number, PesteraClubLinkSummary[]>,
): PesteraClubLinkSummary[] {
  const byId = new Map<number, PesteraClubLinkSummary>();
  for (const list of pesteriByArticol.values()) {
    for (const pestera of list) {
      byId.set(pestera.id, pestera);
    }
  }
  return [...byId.values()].sort((a, b) => a.nume.localeCompare(b.nume, "ro"));
}

export function filterArticoleMembruEntries(
  entries: ArticolMembruEntry[],
  filters: ArticoleMembruListFilters,
  pesteriByArticol: Map<number, PesteraClubLinkSummary[]>,
): ArticolMembruEntry[] {
  const yearSet = new Set(filters.years.map((y) => y.trim()).filter(Boolean));
  const pesteraIdSet = new Set(
    filters.pesteraIds
      .map((id) => Number(id.trim()))
      .filter((id) => Number.isInteger(id) && id > 0),
  );

  return entries.filter((entry) => {
    if (yearSet.size > 0 && !yearSet.has(String(articolMembruEntryYear(entry)))) {
      return false;
    }

    if (pesteraIdSet.size > 0) {
      const linked = pesteriByArticol.get(entry.id) ?? [];
      if (!linked.some((p) => pesteraIdSet.has(p.id))) {
        return false;
      }
    }

    const intocmitKeys = filters.intocmitKeys.map((k) => k.trim()).filter(Boolean);
    if (!articolMatchesIntocmitFilter(entry, intocmitKeys)) {
      return false;
    }

    return true;
  });
}

export function articoleMembruListFiltersActive(filters: ArticoleMembruListFilters): boolean {
  return Boolean(
    filters.years.length > 0 || filters.pesteraIds.length > 0 || filters.intocmitKeys.length > 0,
  );
}

export function pesteriByArticolToRecord(
  map: Map<number, PesteraClubLinkSummary[]>,
): Record<number, PesteraClubLinkSummary[]> {
  return Object.fromEntries(map.entries());
}

export function pesteriByArticolFromRecord(
  record: Record<number, PesteraClubLinkSummary[]>,
): Map<number, PesteraClubLinkSummary[]> {
  return new Map(Object.entries(record).map(([id, list]) => [Number(id), list]));
}