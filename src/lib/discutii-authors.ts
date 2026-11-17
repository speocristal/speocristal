import { membriPickerLabel } from "@/lib/member/picker";
import {
  buildMembruProfileLookups,
  findMembruProfileByUserId,
  type MembruProfileLookups,
} from "@/lib/member/profile-lookup";

export type DiscutieAuthorSnapshot = {
  userId: string;
  displayName: string;
  email: string;
  prenume: string | null;
  nume: string | null;
  avatarUrl: string | null;
  membruId: string | null;
};

export function buildDiscutieAuthorLookups(
  rows: Array<{
    id: string;
    userId?: string | null;
    email: string;
    prenume: string | null;
    nume: string | null;
    avatarUrl?: string | null;
  }>,
): MembruProfileLookups {
  return buildMembruProfileLookups(rows);
}

export function discutieAuthorSnapshot(
  userId: string,
  lookups: MembruProfileLookups,
  fallbackEmail?: string,
): DiscutieAuthorSnapshot {
  const profile = findMembruProfileByUserId(userId, lookups);
  if (profile) {
    return {
      userId,
      displayName: membriPickerLabel(profile),
      email: profile.email,
      prenume: profile.prenume,
      nume: profile.nume,
      avatarUrl: profile.avatarUrl,
      membruId: profile.id,
    };
  }
  const email = fallbackEmail?.trim() || userId;
  return {
    userId,
    displayName: email,
    email,
    prenume: null,
    nume: null,
    avatarUrl: null,
    membruId: null,
  };
}

export function discutieAuthorMapToJson(
  map: Map<string, DiscutieAuthorSnapshot>,
): Record<string, DiscutieAuthorSnapshot> {
  return Object.fromEntries(map);
}