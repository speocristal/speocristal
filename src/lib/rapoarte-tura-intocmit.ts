import "server-only";

import { getMemberByEmail } from "@/lib/member/auth";
import { getMembriDirectorClub, getMembriForRapoartePicker } from "@/lib/member/data";
import type { MembruRow } from "@/lib/member/data";
import { membruProfileMatchesIntocmitLabel } from "@/lib/member/profile-lookup";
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

function directorEntryToProfile(row: {
  id: string;
  userId: string | null;
  email: string;
  prenume: string | null;
  nume: string | null;
  avatarUrl: string | null;
}) {
  return {
    id: row.id,
    userId: row.userId,
    email: row.email,
    prenume: row.prenume,
    nume: row.nume,
    avatarUrl: row.avatarUrl,
  };
}

/** Utilizatorul curent este întocmitul raportului (nume / email / alias din registru). */
export async function raportUserIsIntocmit(
  intocmit: string,
  email: string,
  userId?: string | null,
) {
  const target = normalizeParticipantKey(intocmit);
  if (!target) {
    return false;
  }

  const normalizedEmail = email.trim().toLowerCase();
  if (normalizeParticipantKey(email) === target) {
    return true;
  }

  const ownMember = await getMemberByEmail(email);
  if (ownMember) {
    for (const key of intocmitAliasKeys(ownMember)) {
      if (key === target) {
        return true;
      }
    }
  }

  const uid = userId?.trim() || ownMember?.userId?.trim() || "";
  if (uid) {
    const director = await getMembriDirectorClub();
    const viewerRow =
      director.find((m) => m.userId === uid) ??
      director.find((m) => m.email.toLowerCase() === normalizedEmail);
    if (viewerRow && membruProfileMatchesIntocmitLabel(intocmit, directorEntryToProfile(viewerRow))) {
      return true;
    }
  }

  const membri = await getMembriForRapoartePicker();
  const viewerLabel = defaultIntocmitForEmail(email, membri);
  if (normalizeParticipantKey(viewerLabel) === target) {
    return true;
  }

  const myMembru = membri.find((m) => m.email.toLowerCase() === normalizedEmail) ?? ownMember;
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
export async function canUserCompleteRaport(
  intocmit: string,
  email: string,
  userId?: string | null,
) {
  return !(await raportUserIsIntocmit(intocmit, email, userId));
}
