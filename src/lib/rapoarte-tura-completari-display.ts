import {
  findMembruProfileByName,
  findMembruProfileByUserId,
  membruProfileMatchesIntocmitLabel,
  type MembruProfileLookups,
} from "@/lib/member/profile-lookup";
import { normalizeParticipantKey } from "@/lib/member/picker";
import type { RaportTuraCompletareRow } from "@/lib/rapoarte-tura-completari-data";

/** Autorul completării este același membru ca întocmitul raportului. */
export function completareAutorIsIntocmit(
  intocmit: string,
  completare: Pick<RaportTuraCompletareRow, "autor" | "user_id">,
  lookups: MembruProfileLookups,
): boolean {
  const autor = completare.autor.trim();
  if (!autor) {
    return false;
  }

  if (normalizeParticipantKey(autor) === normalizeParticipantKey(intocmit)) {
    return true;
  }

  const intocmitProfile = findMembruProfileByName(intocmit, lookups);
  const autorProfile =
    findMembruProfileByUserId(completare.user_id, lookups) ??
    findMembruProfileByName(autor, lookups);

  if (intocmitProfile?.userId && completare.user_id === intocmitProfile.userId) {
    return true;
  }

  if (intocmitProfile && autorProfile && intocmitProfile.id === autorProfile.id) {
    return true;
  }

  if (autorProfile && membruProfileMatchesIntocmitLabel(intocmit, autorProfile)) {
    return true;
  }

  return false;
}

export function filterCompletariNotFromIntocmit(
  intocmit: string,
  completari: RaportTuraCompletareRow[],
  lookups: MembruProfileLookups,
) {
  return completari.filter((c) => !completareAutorIsIntocmit(intocmit, c, lookups));
}
