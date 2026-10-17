import "server-only";

import type { MembruRow } from "@/lib/member/data";
import {
  membriPickerLabel,
  normalizeParticipantKey,
  parseParticipantNames,
} from "@/lib/member/picker";
import type { RaportTuraEntry } from "@/lib/rapoarte-tura";
import { getRapoarteTuraEntries } from "@/lib/rapoarte-tura-data";

export function buildMembruRaportMatchKeys(
  member: Pick<MembruRow, "email" | "nume" | "prenume">,
): Set<string> {
  const keys = new Set<string>();
  const label = membriPickerLabel(member);
  if (label.trim()) {
    keys.add(normalizeParticipantKey(label));
  }
  const email = member.email.trim();
  if (email) {
    keys.add(normalizeParticipantKey(email));
  }
  const prenume = member.prenume?.trim();
  const nume = member.nume?.trim();
  if (prenume && nume) {
    keys.add(normalizeParticipantKey(`${prenume} ${nume}`));
    keys.add(normalizeParticipantKey(`${nume} ${prenume}`));
  }
  return keys;
}

/** Membrul apare în lista de participanți a raportului. */
export function raportMembruIsParticipant(
  entry: Pick<RaportTuraEntry, "participanti">,
  keys: Set<string>,
): boolean {
  for (const name of parseParticipantNames(entry.participanti ?? "")) {
    if (keys.has(normalizeParticipantKey(name))) {
      return true;
    }
  }
  return false;
}

/** Rapoarte de tură în care membrul e listat la participanți. */
export async function getRapoarteTuraMentioningMembru(
  member: Pick<MembruRow, "email" | "nume" | "prenume">,
): Promise<RaportTuraEntry[]> {
  const keys = buildMembruRaportMatchKeys(member);
  const entries = await getRapoarteTuraEntries();
  return entries.filter((entry) => raportMembruIsParticipant(entry, keys));
}
