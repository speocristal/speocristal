import type { MembruRow } from "@/lib/member/data";
import type { RaportTuraEntry } from "@/lib/rapoarte-tura";
import {
  buildMembruRaportMatchKeys,
  raportMembruIsParticipant,
} from "@/lib/rapoarte-tura-participant-match";

export function raportTuraYearFromDataInceput(dataInceput: string) {
  const year = Number(dataInceput.split("-")[0]);
  return Number.isFinite(year) ? year : 0;
}

/** Ture (rapoarte) în care membrul e participant, grupate pe id membru. */
export function countMembriTureByYear(
  membri: Pick<MembruRow, "id" | "email" | "nume" | "prenume">[],
  entries: Pick<RaportTuraEntry, "participanti" | "data_inceput">[],
  year: number,
): Map<string, number> {
  const counts = new Map<string, number>();
  const keysById = new Map<string, Set<string>>();

  for (const member of membri) {
    counts.set(member.id, 0);
    keysById.set(member.id, buildMembruRaportMatchKeys(member));
  }

  for (const entry of entries) {
    if (raportTuraYearFromDataInceput(entry.data_inceput) !== year) {
      continue;
    }

    for (const member of membri) {
      const keys = keysById.get(member.id);
      if (!keys || !raportMembruIsParticipant(entry, keys)) {
        continue;
      }
      counts.set(member.id, (counts.get(member.id) ?? 0) + 1);
    }
  }

  return counts;
}

/** Total rapoarte în care membrul apare la participanți (toți anii). */
export function countMembriRapoarteTotal(
  membri: Pick<MembruRow, "id" | "email" | "nume" | "prenume">[],
  entries: Pick<RaportTuraEntry, "participanti">[],
): Map<string, number> {
  const counts = new Map<string, number>();
  const keysById = new Map<string, Set<string>>();

  for (const member of membri) {
    counts.set(member.id, 0);
    keysById.set(member.id, buildMembruRaportMatchKeys(member));
  }

  for (const entry of entries) {
    for (const member of membri) {
      const keys = keysById.get(member.id);
      if (!keys || !raportMembruIsParticipant(entry, keys)) {
        continue;
      }
      counts.set(member.id, (counts.get(member.id) ?? 0) + 1);
    }
  }

  return counts;
}
