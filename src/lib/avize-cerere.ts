import type { AvizCavitate } from "@/lib/avize";

export const AVIZ_CERERE_CONTACT_HEADER = "Persoană de contact pentru urgențe:";

export type AvizCerereContactInfo = {
  numeComplet: string;
  telefon: string | null;
  email: string;
};

export function formatAvizCerereContactBlock(contact: AvizCerereContactInfo | null): string {
  if (!contact) {
    return `${AVIZ_CERERE_CONTACT_HEADER}\n• (selectează persoana din formular)`;
  }

  const telefon = contact.telefon?.trim() || "—";

  return [
    AVIZ_CERERE_CONTACT_HEADER,
    `• Nume: ${contact.numeComplet}`,
    `• Telefon: ${telefon}`,
    `• Email: ${contact.email}`,
  ].join("\n");
}

/** Înlocuiește doar blocul de contact din mesaj, păstrând restul editărilor utilizatorului. */
export function upsertAvizCerereContactInMesaj(
  mesaj: string,
  contact: AvizCerereContactInfo | null,
): string {
  const newBlock = formatAvizCerereContactBlock(contact);
  const header = AVIZ_CERERE_CONTACT_HEADER;

  if (mesaj.includes(header)) {
    const start = mesaj.indexOf(header);
    const afterHeader = start + header.length;
    const rest = mesaj.slice(afterHeader);
    const bulletLines = rest.match(/^\n(?:•[^\n]*\n?)*/);
    const consumed = bulletLines ? bulletLines[0].length : 0;
    return mesaj.slice(0, start) + newBlock + mesaj.slice(afterHeader + consumed);
  }

  const marker = "\nCu stimă,";
  const idx = mesaj.indexOf(marker);
  if (idx >= 0) {
    return `${mesaj.slice(0, idx)}\n\n${newBlock}${mesaj.slice(idx)}`;
  }

  return `${mesaj.trim()}\n\n${newBlock}`;
}

export const AVIZ_CERERE_CAVITATI_INTRO =
  "solicită utilizarea intrărilor din avizul în vigoare pentru:";

export const AVIZ_CERERE_CONFIRMARE =
  "Vă rugăm să ne confirmați posibilitatea efectuării unei intrări conform datelor de mai sus.";

export function sortAvizCerereEntries(entries: AvizCavitate[]): AvizCavitate[] {
  return [...entries].sort((a, b) => a.ordine - b.ordine || a.id - b.id);
}

export function formatAvizCerereCavitatiBlock(entries: AvizCavitate[]): string {
  if (entries.length === 0) {
    return "• (selectează peșterile din aviz)";
  }
  return sortAvizCerereEntries(entries)
    .map((entry) =>
      [
        `• Cavitate: ${entry.denumire_cavitate}`,
        `• Nr. inventar: ${entry.nr_inventar}`,
        `• Aria naturală protejată: ${entry.aria_naturala_protejata}`,
        `• An aviz: ${entry.an}`,
      ].join("\n"),
    )
    .join("\n\n");
}

/** Înlocuiește blocul de peșteri din mesaj, păstrând introducerea și contactul. */
export function upsertAvizCerereCavitatiInMesaj(
  mesaj: string,
  entries: AvizCavitate[],
): string {
  const newBlock = formatAvizCerereCavitatiBlock(entries);
  const intro = AVIZ_CERERE_CAVITATI_INTRO;
  const introIdx = mesaj.indexOf(intro);
  if (introIdx < 0) {
    return mesaj;
  }
  const afterIntro = introIdx + intro.length;
  const tail = mesaj.slice(afterIntro);
  const confirmNeedle = `\n\n${AVIZ_CERERE_CONFIRMARE}`;
  const confirmIdx = tail.indexOf(confirmNeedle);
  if (confirmIdx < 0) {
    return mesaj;
  }
  return mesaj.slice(0, afterIntro) + `\n\n${newBlock}` + tail.slice(confirmIdx);
}

export function buildAvizCerereMesajDefault(entries: AvizCavitate[]): string {
  const parts = [
    "Bună ziua,",
    "",
    `Subsemnatul/a, în calitate de reprezentant al Clubului de Speologie Cristal Oradea, ${AVIZ_CERERE_CAVITATI_INTRO}`,
    "",
    formatAvizCerereCavitatiBlock(entries),
    "",
    AVIZ_CERERE_CONFIRMARE,
    "",
    formatAvizCerereContactBlock(null),
    "",
    "Cu stimă,",
    "Clubul de Speologie Cristal Oradea",
  ];
  return parts.join("\n");
}

export function contactFromMembruOption(option: {
  label: string;
  email: string;
  telefon: string | null;
}): AvizCerereContactInfo {
  return {
    numeComplet: option.label,
    telefon: option.telefon,
    email: option.email,
  };
}