import type { MembruRow } from "@/lib/member/data";

export type MembruPickerOption = {
  id: string;
  label: string;
  prenume: string | null;
  nume: string | null;
  email: string;
};

export type MembruContactPickerOption = MembruPickerOption & {
  email: string;
  telefon: string | null;
};

export function membriPickerLabel(row: Pick<MembruRow, "nume" | "prenume" | "email">) {
  if (row.prenume?.trim() && row.nume?.trim()) {
    return `${row.prenume.trim()} ${row.nume.trim()}`;
  }
  return row.email;
}

/** Doar membri activi (approved) — fără invitații / suspendați. */
const RAPORT_MEMBRU_STATUSES = new Set<MembruRow["status"]>(["approved"]);

/** Nume afișat pentru „Întocmit” la raport nou — contul curent din registru. */
export function defaultIntocmitForEmail(
  email: string,
  membri: Pick<MembruRow, "email" | "nume" | "prenume">[],
): string {
  const normalized = email.trim().toLowerCase();
  const row = membri.find((m) => m.email.toLowerCase() === normalized);
  if (row) {
    return membriPickerLabel(row);
  }
  return email.trim();
}

export function membriToPickerOptions(rows: MembruRow[]): MembruPickerOption[] {
  return rows
    .filter((row) => RAPORT_MEMBRU_STATUSES.has(row.status))
    .map((row) => ({
      id: row.id,
      label: membriPickerLabel(row),
      prenume: row.prenume,
      nume: row.nume,
      email: row.email,
    }))
    .sort((a, b) => a.label.localeCompare(b.label, "ro"));
}

/** Id opțiune pentru un nume afișat (ex. la editare articol / aviz). */
export function membruPickerOptionIdForLabel(
  label: string,
  options: MembruPickerOption[],
): string {
  const normalized = normalizeParticipantKey(label);
  if (!normalized) {
    return "";
  }
  return (
    options.find((option) => normalizeParticipantKey(option.label) === normalized)?.id ?? ""
  );
}

export function membriToContactPickerOptions(rows: MembruRow[]): MembruContactPickerOption[] {
  return rows
    .filter((row) => RAPORT_MEMBRU_STATUSES.has(row.status))
    .map((row) => ({
      id: row.id,
      label: membriPickerLabel(row),
      prenume: row.prenume,
      nume: row.nume,
      email: row.email,
      telefon: row.telefon,
    }))
    .sort((a, b) => a.label.localeCompare(b.label, "ro"));
}

export function normalizeParticipantKey(value: string) {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();
}

export type MembruNameSearchFields = Pick<MembruRow, "prenume" | "nume" | "email">;

/** Filtrare client — nume (inclusiv ordine inversă) sau email. */
export function membriNameFieldsMatchSearch(row: MembruNameSearchFields, query: string) {
  const q = normalizeParticipantKey(query);
  if (!q) {
    return true;
  }

  const prenume = row.prenume?.trim() ?? "";
  const nume = row.nume?.trim() ?? "";
  const displayName =
    prenume && nume ? `${prenume} ${nume}` : prenume || nume || "—";
  const labels = [
    displayName,
    prenume,
    nume,
    prenume && nume ? `${prenume} ${nume}` : "",
    prenume && nume ? `${nume} ${prenume}` : "",
    row.email,
  ]
    .map((value) => normalizeParticipantKey(value))
    .filter(Boolean);

  return labels.some((label) => label.includes(q));
}

/** Extrage numele din textarea (cu sau fără numerotare „1. …”). */
export function parseParticipantNames(text: string): string[] {
  const names: string[] = [];
  const seen = new Set<string>();

  for (const line of text.split("\n")) {
    const trimmed = line.trim();
    if (!trimmed) {
      continue;
    }
    const name = trimmed.replace(/^\d+\.\s*/, "").trim();
    if (!name) {
      continue;
    }
    const key = normalizeParticipantKey(name);
    if (seen.has(key)) {
      continue;
    }
    seen.add(key);
    names.push(name);
  }

  return names;
}

export function formatParticipantNames(names: string[]): string {
  const unique: string[] = [];
  const seen = new Set<string>();

  for (const name of names) {
    const trimmed = name.trim();
    if (!trimmed) {
      continue;
    }
    const key = normalizeParticipantKey(trimmed);
    if (seen.has(key)) {
      continue;
    }
    seen.add(key);
    unique.push(trimmed);
  }

  return unique.map((name, index) => `${index + 1}. ${name}`).join("\n");
}

export function appendParticipantLine(current: string, name: string) {
  const trimmedName = name.trim();
  if (!trimmedName) {
    return current;
  }

  const trimmed = current.trim();
  if (!trimmed) {
    return `1. ${trimmedName}`;
  }

  const lines = trimmed.split("\n").filter((line) => line.trim());
  const normalize = (value: string) =>
    value
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase();

  const haystack = normalize(trimmed);
  const needle = normalize(trimmedName);
  if (haystack.includes(needle)) {
    return current;
  }

  const allNumbered = lines.every((line) => /^\d+\.\s/.test(line.trim()));
  if (allNumbered) {
    const next = lines.length + 1;
    return `${trimmed}\n${next}. ${trimmedName}`;
  }

  return `${trimmed}\n${trimmedName}`;
}
