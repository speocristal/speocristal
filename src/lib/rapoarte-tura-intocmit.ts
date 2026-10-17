import "server-only";

import { getMembriForRapoartePicker } from "@/lib/member/data";
import type { MembruRow } from "@/lib/member/data";
import { defaultIntocmitForEmail, membriPickerLabel, normalizeParticipantKey } from "@/lib/member/picker";

function intocmitAliasKeys(m: Pick<MembruRow, "email" | "nume" | "prenume">) {
  const keys = new Set<string>();
  const label = membriPickerLabel(m).trim();
  if (label) {
    keys.add(normalizeParticipantKey(label));
  }
  const email = m.email.trim();
  if (email) {
    keys.add(normalizeParticipantKey(email));
  }
  const prenume = m.prenume?.trim();
  const nume = m.nume?.trim();
  if (prenume && nume) {
    keys.add(normalizeParticipantKey(`${prenume} ${nume}`));
    keys.add(normalizeParticipantKey(`${nume} ${prenume}`));
  } else if (nume) {
    keys.add(normalizeParticipantKey(nume));
  } else if (prenume) {
    keys.add(normalizeParticipantKey(prenume));
  }
  return keys;
}

/** Utilizatorul curent este întocmitul raportului (nume / email / alias din registru). */
export async function raportUserIsIntocmit(intocmit: string, email: string) {
  const target = normalizeParticipantKey(intocmit);
  if (!target) {
    return false;
  }

  const normalizedEmail = email.trim().toLowerCase();
  if (normalizeParticipantKey(email) === target) {
    return true;
  }

  const membri = await getMembriForRapoartePicker();
  const viewerLabel = defaultIntocmitForEmail(email, membri);
  if (normalizeParticipantKey(viewerLabel) === target) {
    return true;
  }

  const myMembru = membri.find((m) => m.email.toLowerCase() === normalizedEmail);
  if (myMembru) {
    for (const key of intocmitAliasKeys(myMembru)) {
      if (key === target) {
        return true;
      }
    }
  }

  for (const m of membri) {
    if (!intocmitAliasKeys(m).has(target)) {
      continue;
    }
    return m.email.toLowerCase() === normalizedEmail;
  }

  return false;
}

/** Completare permisă doar dacă raportul nu e al tău (nu ești întocmit). */
export async function canUserCompleteRaport(intocmit: string, email: string) {
  return !(await raportUserIsIntocmit(intocmit, email));
}
