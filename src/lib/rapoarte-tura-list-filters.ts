import type { MembruRow } from "@/lib/member/data";
import { normalizeParticipantKey } from "@/lib/member/picker";
import {
  buildMembruRaportMatchKeys,
  raportMembruIsParticipant,
} from "@/lib/rapoarte-tura-participant-match";
import type { RaportTuraEntry } from "@/lib/rapoarte-tura";
import type { PesteraClubLinkSummary } from "@/lib/rapoarte-tura-pesteri-club-data";

export type RapoarteTuraListFilters = {
  /** Gol = toți anii; altfel rapoarte din anii selectați. */
  years: string[];
  /** Gol = toate lunile; altfel „01”–„12”, luna din data de început. */
  months: string[];
  pesteraIds: string[];
  participantIds: string[];
  /** Chei normalizate din câmpul întocmit (autor raport). */
  intocmitKeys: string[];
};

/** La deschiderea listei: anul curent; reset revine aici. */
export function defaultRapoarteTuraListFilters(
  referenceDate: Date = new Date(),
): RapoarteTuraListFilters {
  return {
    years: [String(referenceDate.getFullYear())],
    months: [],
    pesteraIds: [],
    participantIds: [],
    intocmitKeys: [],
  };
}

export function splitIntocmitLabels(intocmit: string): string[] {
  const raw = intocmit.trim();
  if (!raw) {
    return [];
  }
  if (raw.includes(",")) {
    return raw
      .split(",")
      .map((part) => part.trim())
      .filter(Boolean);
  }
  return [raw];
}

export function intocmitLabelKeys(intocmit: string): Set<string> {
  const keys = new Set<string>();
  for (const label of splitIntocmitLabels(intocmit)) {
    const key = normalizeParticipantKey(label);
    if (key) {
      keys.add(key);
    }
  }
  return keys;
}

export function collectIntocmitFilterOptions(
  entries: Pick<RaportTuraEntry, "intocmit">[],
): { id: string; label: string }[] {
  const byKey = new Map<string, string>();
  for (const entry of entries) {
    for (const label of splitIntocmitLabels(entry.intocmit ?? "")) {
      const key = normalizeParticipantKey(label);
      if (!key) {
        continue;
      }
      const prev = byKey.get(key);
      if (!prev || label.length > prev.length) {
        byKey.set(key, label);
      }
    }
  }
  return [...byKey.entries()]
    .map(([id, label]) => ({ id, label }))
    .sort((a, b) => a.label.localeCompare(b.label, "ro"));
}

function raportMatchesIntocmitFilter(
  entry: Pick<RaportTuraEntry, "intocmit">,
  selectedKeys: string[],
): boolean {
  if (selectedKeys.length === 0) {
    return true;
  }
  const entryKeys = intocmitLabelKeys(entry.intocmit ?? "");
  return selectedKeys.some((key) => entryKeys.has(key));
}

export function raportTuraEntryYear(entry: Pick<RaportTuraEntry, "data_inceput">): number {
  const [y] = entry.data_inceput.split("-").map(Number);
  return y;
}

export function collectRaportTuraFilterYears(
  entries: Pick<RaportTuraEntry, "data_inceput">[],
): number[] {
  const years = new Set<number>();
  for (const entry of entries) {
    const year = raportTuraEntryYear(entry);
    if (Number.isFinite(year) && year > 0) {
      years.add(year);
    }
  }
  return [...years].sort((a, b) => b - a);
}

export function collectPesteraFilterOptions(
  pesteriByRaport: Map<number, PesteraClubLinkSummary[]>,
): PesteraClubLinkSummary[] {
  const byId = new Map<number, PesteraClubLinkSummary>();
  for (const list of pesteriByRaport.values()) {
    for (const pestera of list) {
      byId.set(pestera.id, pestera);
    }
  }
  return [...byId.values()].sort((a, b) => a.nume.localeCompare(b.nume, "ro"));
}

export function filterRapoarteTuraEntries(
  entries: RaportTuraEntry[],
  filters: RapoarteTuraListFilters,
  pesteriByRaport: Map<number, PesteraClubLinkSummary[]>,
  membriForParticipant: Pick<MembruRow, "id" | "email" | "nume" | "prenume">[],
): RaportTuraEntry[] {
  const yearSet = new Set(filters.years.map((y) => y.trim()).filter(Boolean));
  const monthSet = new Set(filters.months.map((m) => m.trim()).filter(Boolean));

  const pesteraIdSet = new Set(
    filters.pesteraIds
      .map((id) => Number(id.trim()))
      .filter((id) => Number.isInteger(id) && id > 0),
  );

  const participantKeysList = filters.participantIds
    .map((id) => id.trim())
    .filter(Boolean)
    .map((id) => membriForParticipant.find((m) => m.id === id))
    .filter((m): m is Pick<MembruRow, "id" | "email" | "nume" | "prenume"> => m != null)
    .map((m) => buildMembruRaportMatchKeys(m));

  return entries.filter((entry) => {
    if (yearSet.size > 0 && !yearSet.has(String(raportTuraEntryYear(entry)))) {
      return false;
    }

    // shortcut: only data_inceput month, same as the year filter; match data_sfarsit too if a tour that crosses months should appear in both.
    if (monthSet.size > 0 && !monthSet.has(entry.data_inceput.slice(5, 7))) {
      return false;
    }

    if (pesteraIdSet.size > 0) {
      const linked = pesteriByRaport.get(entry.id) ?? [];
      if (!linked.some((p) => pesteraIdSet.has(p.id))) {
        return false;
      }
    }

    if (participantKeysList.length > 0) {
      const matchesAny = participantKeysList.some((keys) =>
        raportMembruIsParticipant(entry, keys),
      );
      if (!matchesAny) {
        return false;
      }
    }

    const intocmitKeys = filters.intocmitKeys.map((k) => k.trim()).filter(Boolean);
    if (!raportMatchesIntocmitFilter(entry, intocmitKeys)) {
      return false;
    }

    return true;
  });
}

export function rapoarteTuraListFiltersActive(filters: RapoarteTuraListFilters): boolean {
  return Boolean(
    filters.years.length > 0 ||
      filters.months.length > 0 ||
      filters.pesteraIds.length > 0 ||
      filters.participantIds.length > 0 ||
      filters.intocmitKeys.length > 0,
  );
}

/** Map serializabil pentru client (Map nu trece prin RSC → client). */
export function pesteriByRaportToRecord(
  map: Map<number, PesteraClubLinkSummary[]>,
): Record<number, PesteraClubLinkSummary[]> {
  return Object.fromEntries(map.entries());
}

export function pesteriByRaportFromRecord(
  record: Record<number, PesteraClubLinkSummary[]>,
): Map<number, PesteraClubLinkSummary[]> {
  return new Map(Object.entries(record).map(([id, list]) => [Number(id), list]));
}
