import type { MembruRow } from "@/lib/member/data";
import {
  buildMembruRaportMatchKeys,
  raportMembruIsParticipant,
} from "@/lib/rapoarte-tura-participant-match";
import type { RaportTuraEntry } from "@/lib/rapoarte-tura";
import type { PesteraClubLinkSummary } from "@/lib/rapoarte-tura-pesteri-club-data";

export type RapoarteTuraListFilters = {
  year: string;
  pesteraId: string;
  participantId: string;
};

export const EMPTY_RAPOARTE_TURA_LIST_FILTERS: RapoarteTuraListFilters = {
  year: "",
  pesteraId: "",
  participantId: "",
};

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
  const year = filters.year.trim();
  const pesteraId = filters.pesteraId.trim();
  const participantId = filters.participantId.trim();

  const participant = participantId
    ? membriForParticipant.find((m) => m.id === participantId)
    : null;
  const participantKeys = participant ? buildMembruRaportMatchKeys(participant) : null;

  const pesteraIdNum = pesteraId ? Number(pesteraId) : null;

  return entries.filter((entry) => {
    if (year && String(raportTuraEntryYear(entry)) !== year) {
      return false;
    }

    if (pesteraIdNum != null && Number.isInteger(pesteraIdNum)) {
      const linked = pesteriByRaport.get(entry.id) ?? [];
      if (!linked.some((p) => p.id === pesteraIdNum)) {
        return false;
      }
    }

    if (participantKeys && !raportMembruIsParticipant(entry, participantKeys)) {
      return false;
    }

    return true;
  });
}

export function rapoarteTuraListFiltersActive(filters: RapoarteTuraListFilters): boolean {
  return Boolean(filters.year || filters.pesteraId || filters.participantId);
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
