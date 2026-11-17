import "server-only";

import { createClient } from "@/lib/supabase/server";
import type { PesteraClubEntry } from "@/lib/pesteri-club";

export type PesteraClubLinkSummary = Pick<PesteraClubEntry, "id" | "nume" | "slug">;

async function loadPesteraClubSummaries(ids: number[]): Promise<PesteraClubLinkSummary[]> {
  if (ids.length === 0) {
    return [];
  }

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("pesteri_club")
    .select("id, nume, slug")
    .in("id", ids)
    .is("sters_la", null);

  if (error) {
    throw new Error(`Nu s-au putut încărca peșterile: ${error.message}`);
  }

  return data.sort((a, b) => a.nume.localeCompare(b.nume, "ro"));
}

export async function getPesteriClubForArticol(articolId: number): Promise<PesteraClubLinkSummary[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("articole_membru_pesteri_club")
    .select("pestera_club_id")
    .eq("articol_id", articolId);

  if (error) {
    throw new Error(`Nu s-au putut încărca referințele: ${error.message}`);
  }

  return loadPesteraClubSummaries(data.map((row) => row.pestera_club_id));
}

export async function getPesteraClubIdsForArticol(articolId: number): Promise<number[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("articole_membru_pesteri_club")
    .select("pestera_club_id")
    .eq("articol_id", articolId);

  if (error) {
    throw new Error(`Nu s-au putut încărca referințele: ${error.message}`);
  }

  return data.map((row) => row.pestera_club_id);
}

export async function setArticolPesteriClub(articolId: number, pesteraClubIds: number[]) {
  const supabase = await createClient();

  const { error: deleteError } = await supabase
    .from("articole_membru_pesteri_club")
    .delete()
    .eq("articol_id", articolId);

  if (deleteError) {
    throw new Error(`Nu s-au putut actualiza referințele: ${deleteError.message}`);
  }

  if (pesteraClubIds.length === 0) {
    return;
  }

  const rows = pesteraClubIds.map((pestera_club_id) => ({
    articol_id: articolId,
    pestera_club_id,
  }));

  const { error: insertError } = await supabase.from("articole_membru_pesteri_club").insert(rows);

  if (insertError) {
    throw new Error(`Nu s-au putut salva referințele: ${insertError.message}`);
  }
}

export async function filterValidActivePesteraClubIds(ids: number[]): Promise<number[]> {
  if (ids.length === 0) {
    return [];
  }

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("pesteri_club")
    .select("id")
    .in("id", ids)
    .is("sters_la", null);

  if (error) {
    throw new Error(`Nu s-au putut verifica peșterile: ${error.message}`);
  }

  const allowed = new Set(data.map((row) => row.id));
  return [...new Set(ids)].filter((id) => allowed.has(id));
}