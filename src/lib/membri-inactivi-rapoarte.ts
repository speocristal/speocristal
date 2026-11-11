import type { MembruRow } from "@/lib/member/data";
import { buildMembruRaportMatchKeys } from "@/lib/rapoarte-tura-participant-match";
import type { RaportTuraEntry } from "@/lib/rapoarte-tura";
import { normalizeParticipantKey, parseParticipantNames } from "@/lib/member/picker";

export type MembruInactivDinRaport = {
  /** Cheie stabilă (normalizeParticipantKey) — folosită în URL. */
  key: string;
  displayName: string;
  raportCount: number;
  /** Cea mai recentă tură (data_inceput) în care apare numele. */
  ultimaTura: string | null;
};

const JUNK_NAME =
  /^(participanti|participan|participant|obiectiv|zona|descriere|concluzie|scop|tura|raport)$/i;

function cleanSegment(raw: string) {
  return raw
    .replace(/^\d+\.\s*/, "")
    .replace(/^[-–—•]\s*/, "")
    .trim();
}

/** Extrage etichete de persoane din câmpul participanți (linii, virgule, punct și virgulă). */
export function extractParticipantLabelsFromText(text: string): string[] {
  const out: string[] = [];
  const seen = new Set<string>();

  const push = (raw: string) => {
    let name = cleanSegment(raw);
    name = name.replace(/^participanți?\s*:?\s*/i, "").trim();
    if (!name || name.length > 120) {
      return;
    }
    if (JUNK_NAME.test(normalizeParticipantKey(name))) {
      return;
    }
    if (/^https?:\/\//i.test(name) || name.includes("@")) {
      return;
    }
    const key = normalizeParticipantKey(name);
    if (key.length < 2 || seen.has(key)) {
      return;
    }
    seen.add(key);
    out.push(name);
  };

  for (const line of text.split("\n")) {
    const trimmed = line.trim();
    if (!trimmed) {
      continue;
    }
    if (/[,;]/.test(trimmed)) {
      for (const part of trimmed.split(/[,;]/)) {
        push(part);
      }
    } else {
      push(trimmed);
    }
  }

  for (const name of parseParticipantNames(text)) {
    push(name);
  }

  return out;
}

function buildApprovedMemberKeys(
  membri: Pick<MembruRow, "email" | "nume" | "prenume" | "status">[],
) {
  const keys = new Set<string>();
  for (const member of membri) {
    if (member.status !== "approved") {
      continue;
    }
    for (const key of buildMembruRaportMatchKeys(member)) {
      keys.add(key);
    }
  }
  return keys;
}

function nameMatchesMember(name: string, memberKeys: Set<string>) {
  const key = normalizeParticipantKey(name);
  if (memberKeys.has(key)) {
    return true;
  }
  for (const memberKey of memberKeys) {
    if (memberKey.length >= 4 && (key.includes(memberKey) || memberKey.includes(key))) {
      return true;
    }
  }
  return false;
}

/**
 * Nume care apar în rapoarte (participanți / întocmit) dar nu corespund unui membru activ din registru.
 */
export function listMembriInactiviDinRapoarte(
  membri: Pick<MembruRow, "email" | "nume" | "prenume" | "status">[],
  entries: Pick<RaportTuraEntry, "participanti" | "data_inceput" | "intocmit">[],
): MembruInactivDinRaport[] {
  const memberKeys = buildApprovedMemberKeys(membri);
  const byKey = new Map<string, { displayName: string; count: number; ultimaTura: string | null }>();

  const register = (rawName: string, dataInceput: string) => {
    const name = cleanSegment(rawName);
    if (!name || nameMatchesMember(name, memberKeys)) {
      return;
    }
    const key = normalizeParticipantKey(name);
    if (key.length < 2 || JUNK_NAME.test(key)) {
      return;
    }

    const prev = byKey.get(key);
    if (!prev) {
      byKey.set(key, { displayName: name, count: 1, ultimaTura: dataInceput });
      return;
    }
    prev.count += 1;
    if (!prev.ultimaTura || dataInceput > prev.ultimaTura) {
      prev.ultimaTura = dataInceput;
    }
    if (name.length > prev.displayName.length) {
      prev.displayName = name;
    }
  };

  for (const entry of entries) {
    const dataInceput = entry.data_inceput;
    for (const label of extractParticipantLabelsFromText(entry.participanti ?? "")) {
      register(label, dataInceput);
    }
    const intocmit = entry.intocmit?.trim();
    if (intocmit && !intocmit.includes("@")) {
      register(intocmit, dataInceput);
    }
  }

  return [...byKey.entries()]
    .map(([key, row]) => ({
      key,
      displayName: row.displayName,
      raportCount: row.count,
      ultimaTura: row.ultimaTura,
    }))
    .sort((a, b) => a.displayName.localeCompare(b.displayName, "ro"));
}

/** Raportul menționează numele inactiv (participanți sau întocmit), după aceeași regulă ca lista. */
export function raportMentionsInactiveKey(
  entry: Pick<RaportTuraEntry, "participanti" | "intocmit">,
  key: string,
): boolean {
  for (const label of extractParticipantLabelsFromText(entry.participanti ?? "")) {
    const name = cleanSegment(label);
    if (!name) {
      continue;
    }
    if (normalizeParticipantKey(name) === key) {
      return true;
    }
  }
  const intocmit = entry.intocmit?.trim();
  if (intocmit && !intocmit.includes("@")) {
    for (const part of intocmit.includes(",") ? intocmit.split(",") : [intocmit]) {
      const name = cleanSegment(part);
      if (name && normalizeParticipantKey(name) === key) {
        return true;
      }
    }
  }
  return false;
}

export function filterRapoarteMentioningInactiveKey<T extends Pick<RaportTuraEntry, "participanti" | "intocmit">>(
  entries: T[],
  key: string,
): T[] {
  return entries.filter((entry) => raportMentionsInactiveKey(entry, key));
}

export function getMembruInactivDinRaportByKey(
  key: string,
  membri: Pick<MembruRow, "email" | "nume" | "prenume" | "status">[],
  entries: Pick<RaportTuraEntry, "participanti" | "data_inceput" | "intocmit">[],
): MembruInactivDinRaport | null {
  const normalized = normalizeParticipantKey(key);
  if (normalized.length < 2) {
    return null;
  }
  return listMembriInactiviDinRapoarte(membri, entries).find((row) => row.key === normalized) ?? null;
}
