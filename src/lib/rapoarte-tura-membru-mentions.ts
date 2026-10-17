import "server-only";

import type { MembruRow } from "@/lib/member/data";
import type { RaportTuraEntry } from "@/lib/rapoarte-tura";
import { getRapoarteTuraEntries } from "@/lib/rapoarte-tura-data";
import {
  buildMembruRaportMatchKeys,
  raportMembruIsParticipant,
} from "@/lib/rapoarte-tura-participant-match";

export { buildMembruRaportMatchKeys, raportMembruIsParticipant } from "@/lib/rapoarte-tura-participant-match";

/** Rapoarte de tură în care membrul e listat la participanți. */
export async function getRapoarteTuraMentioningMembru(
  member: Pick<MembruRow, "email" | "nume" | "prenume">,
): Promise<RaportTuraEntry[]> {
  const keys = buildMembruRaportMatchKeys(member);
  const entries = await getRapoarteTuraEntries();
  return entries.filter((entry) => raportMembruIsParticipant(entry, keys));
}
