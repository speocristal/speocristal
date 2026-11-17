import "server-only";

import { createClient } from "@/lib/supabase/server";
import type { ArticolMembruEntry } from "@/lib/articol-membru";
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

export async function getPesteriClubMapForArticole(
  articolIds: number[],
): Promise<Map<number, PesteraClubLinkSummary[]>> {
  const map = new Map<number, PesteraClubLinkSummary[]>();
  if (articolIds.length === 0) {
    return map;
  }

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("articole_membru_pesteri_club")
    .select("articol_id, pestera_club_id")
    .in("articol_id", articolIds);

  if (error) {
    throw new Error(`Nu s-au putut încărca peșterile articolelor: ${error.message}`);
  }

  const pesteraIds = [...new Set(data.map((row) => row.pestera_club_id))];
  const summaries = await loadPesteraClubSummaries(pesteraIds);
  const byId = new Map(summaries.map((p) => [p.id, p]));

  for (const row of data) {
    const pestera = byId.get(row.pestera_club_id);
    if (!pestera) {
      continue;
    }
    const list = map.get(row.articol_id) ?? [];
    list.push(pestera);
    map.set(row.articol_id, list);
  }

  for (const [articolId, list] of map) {
    map.set(
      articolId,
      [...list].sort((a, b) => a.nume.localeCompare(b.nume, "ro")),
    );
  }

  return map;
}

export async function getArticoleForPesteraClub(
  pesteraClubId: number,
): Promise<ArticolMembruEntry[]> {
  const supabase = await createClient();
  const { data: links, error: linkError } = await supabase
    .from("articole_membru_pesteri_club")
    .select("articol_id")
    .eq("pestera_club_id", pesteraClubId);

  if (linkError) {
    throw new Error(`Nu s-au putut încărca articolele: ${linkError.message}`);
  }

  const ids = links.map((row) => row.articol_id);
  if (ids.length === 0) {
    return [];
  }

  const { data, error } = await supabase
    .from("articole_membru")
    .select("*")
    .in("id", ids)
    .is("sters_la", null)
    .order("data_articol", { ascending: false })
    .order("id", { ascending: false });

  if (error) {
    throw new Error(`Nu s-au putut încărca articolele: ${error.message}`);
  }

  return data;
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