import { normalizeParticipantKey } from "@/lib/member/picker";

/** Același membru ca întocmitul raportului (comparare nume, fără diacritice). */
export function raportIntocmitMatchesUser(intocmit: string, userLabel: string) {
  const a = normalizeParticipantKey(intocmit);
  const b = normalizeParticipantKey(userLabel);
  if (!a || !b) {
    return false;
  }
  return a === b;
}
