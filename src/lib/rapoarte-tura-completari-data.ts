import "server-only";

import { createClient } from "@/lib/supabase/server";

export type RaportTuraCompletareRow = {
  id: number;
  raport_id: number;
  user_id: string;
  autor: string;
  completare: string;
  galerie: string[];
  created_at: string;
  updated_at: string;
};

export async function getRaportTuraCompletari(
  raportId: number,
): Promise<RaportTuraCompletareRow[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("rapoarte_tura_completari")
    .select("id, raport_id, user_id, autor, completare, galerie, created_at, updated_at")
    .eq("raport_id", raportId)
    .order("updated_at", { ascending: true });

  if (error) {
    throw new Error(`Nu s-au putut încărca completările: ${error.message}`);
  }

  return (data ?? []).map((row) => ({
    ...row,
    galerie: row.galerie ?? [],
  }));
}

export function findRaportTuraCompletareForUser(
  rows: RaportTuraCompletareRow[],
  userId: string | null | undefined,
) {
  const uid = userId?.trim();
  if (!uid) {
    return null;
  }
  const row = rows.find((entry) => entry.user_id === uid);
  return row ?? null;
}
