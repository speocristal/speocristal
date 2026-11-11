import "server-only";

import type { MembruDirectorRow, MembruProfileRow } from "@/lib/member/data";
import { getMembriDirectorClub } from "@/lib/member/data";

/** Profil vizibil în directorul clubului (membri aprobați citesc colegii via RPC). */
export function membruProfileFromDirectorRow(row: MembruDirectorRow): MembruProfileRow {
  return {
    id: row.id,
    userId: row.userId,
    email: row.email,
    status: row.activ ? "approved" : "suspended",
    cerutLa: "",
    aprobatLa: null,
    nume: row.nume,
    prenume: row.prenume,
    telefon: row.telefon,
    avatarUrl: row.avatarUrl,
    descriere: row.descriere,
  };
}

export async function getMembruProfileForClubMember(id: string): Promise<MembruProfileRow | null> {
  const directory = await getMembriDirectorClub();
  const row = directory.find((entry) => entry.id === id);
  return row ? membruProfileFromDirectorRow(row) : null;
}
