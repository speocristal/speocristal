import { membriPickerLabel, normalizeParticipantKey } from "@/lib/member/picker";

export type MembruProfileLookupEntry = {
  id: string;
  userId: string | null;
  email: string;
  prenume: string | null;
  nume: string | null;
  avatarUrl: string | null;
};

export type MembruProfileLookups = {
  byNameKey: Map<string, MembruProfileLookupEntry>;
  byId: Map<string, MembruProfileLookupEntry>;
  byUserId: Map<string, MembruProfileLookupEntry>;
};

function nameKeysForEntry(entry: MembruProfileLookupEntry) {
  const keys = new Set<string>();
  const label = membriPickerLabel(entry);
  if (label.trim()) {
    keys.add(normalizeParticipantKey(label));
  }
  if (entry.email.trim()) {
    keys.add(normalizeParticipantKey(entry.email));
  }
  const prenume = entry.prenume?.trim();
  const nume = entry.nume?.trim();
  if (prenume && nume) {
    keys.add(normalizeParticipantKey(`${prenume} ${nume}`));
    keys.add(normalizeParticipantKey(`${nume} ${prenume}`));
  }
  return keys;
}

export function buildMembruProfileLookups(
  rows: Array<{
    id: string;
    userId?: string | null;
    email: string;
    prenume: string | null;
    nume: string | null;
    avatarUrl?: string | null;
  }>,
): MembruProfileLookups {
  const byNameKey = new Map<string, MembruProfileLookupEntry>();
  const byId = new Map<string, MembruProfileLookupEntry>();
  const byUserId = new Map<string, MembruProfileLookupEntry>();

  for (const row of rows) {
    const entry: MembruProfileLookupEntry = {
      id: row.id,
      userId: row.userId ?? null,
      email: row.email,
      prenume: row.prenume,
      nume: row.nume,
      avatarUrl: row.avatarUrl?.trim() ? row.avatarUrl.trim() : null,
    };
    byId.set(entry.id, entry);
    if (entry.userId) {
      byUserId.set(entry.userId, entry);
    }
    for (const key of nameKeysForEntry(entry)) {
      if (!byNameKey.has(key)) {
        byNameKey.set(key, entry);
      }
    }
  }

  return { byNameKey, byId, byUserId };
}

export function findMembruProfileByName(
  name: string,
  lookups: MembruProfileLookups,
): MembruProfileLookupEntry | null {
  const key = normalizeParticipantKey(name);
  if (!key) {
    return null;
  }
  return lookups.byNameKey.get(key) ?? null;
}

export function findMembruProfileByUserId(
  userId: string,
  lookups: MembruProfileLookups,
): MembruProfileLookupEntry | null {
  return lookups.byUserId.get(userId) ?? null;
}

/** Întocmitul raportului (text) este același membru ca profilul dat (inclusiv „Nume Prenume” vs „Prenume Nume”). */
export function membruProfileMatchesIntocmitLabel(
  intocmit: string,
  profile: MembruProfileLookupEntry,
): boolean {
  const key = normalizeParticipantKey(intocmit);
  if (!key) {
    return false;
  }
  for (const alias of nameKeysForEntry(profile)) {
    if (alias === key) {
      return true;
    }
  }
  return false;
}
