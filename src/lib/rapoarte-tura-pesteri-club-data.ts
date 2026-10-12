import "server-only";

import { createClient } from "@/lib/supabase/server";
import type { PesteraClubEntry } from "@/lib/pesteri-club";
import type { RaportTuraEntry } from "@/lib/rapoarte-tura";

export type PesteraClubLinkSummary = Pick<PesteraClubEntry, "id" | "nume" | "slug">;

export async function getPesteraClubIdsForRaport(raportId: number): Promise<number[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("rapoarte_tura_pesteri_club")
    .select("pestera_club_id")
    .eq("raport_id", raportId);

  if (error) {
    throw new Error(`Nu s-au putut încărca peșterile raportului: ${error.message}`);
  }

  return data.map((row) => row.pestera_club_id);
}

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

export async function getPesteriClubForRaport(raportId: number): Promise<PesteraClubLinkSummary[]> {
  const ids = await getPesteraClubIdsForRaport(raportId);
  return loadPesteraClubSummaries(ids);
}

export async function getPesteriClubMapForRapoarte(
  raportIds: number[],
): Promise<Map<number, PesteraClubLinkSummary[]>> {
  const map = new Map<number, PesteraClubLinkSummary[]>();
  if (raportIds.length === 0) {
    return map;
  }

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("rapoarte_tura_pesteri_club")
    .select("raport_id, pestera_club_id")
    .in("raport_id", raportIds);

  if (error) {
    throw new Error(`Nu s-au putut încărca peșterile rapoartelor: ${error.message}`);
  }

  const pesteraIds = [...new Set(data.map((row) => row.pestera_club_id))];
  const summaries = await loadPesteraClubSummaries(pesteraIds);
  const byId = new Map(summaries.map((p) => [p.id, p]));

  for (const row of data) {
    const pestera = byId.get(row.pestera_club_id);
    if (!pestera) {
      continue;
    }
    const list = map.get(row.raport_id) ?? [];
    list.push(pestera);
    map.set(row.raport_id, list);
  }

  for (const [raportId, list] of map) {
    map.set(
      raportId,
      [...list].sort((a, b) => a.nume.localeCompare(b.nume, "ro")),
    );
  }

  return map;
}

export async function getRapoarteForPesteraClub(pesteraClubId: number): Promise<RaportTuraEntry[]> {
  const supabase = await createClient();
  const { data: links, error: linkError } = await supabase
    .from("rapoarte_tura_pesteri_club")
    .select("raport_id")
    .eq("pestera_club_id", pesteraClubId);

  if (linkError) {
    throw new Error(`Nu s-au putut încărca rapoartele: ${linkError.message}`);
  }

  const ids = links.map((row) => row.raport_id);
  if (ids.length === 0) {
    return [];
  }

  const { data, error } = await supabase
    .from("rapoarte_tura")
    .select("*")
    .in("id", ids)
    .is("sters_la", null)
    .order("data_inceput", { ascending: false })
    .order("nr", { ascending: false });

  if (error) {
    throw new Error(`Nu s-au putut încărca rapoartele: ${error.message}`);
  }

  return data;
}

export async function setRaportPesteriClub(raportId: number, pesteraClubIds: number[]) {
  const supabase = await createClient();

  const { error: deleteError } = await supabase
    .from("rapoarte_tura_pesteri_club")
    .delete()
    .eq("raport_id", raportId);

  if (deleteError) {
    throw new Error(`Nu s-au putut actualiza peșterile: ${deleteError.message}`);
  }

  if (pesteraClubIds.length === 0) {
    return;
  }

  const rows = pesteraClubIds.map((pestera_club_id) => ({
    raport_id: raportId,
    pestera_club_id,
  }));

  const { error: insertError } = await supabase.from("rapoarte_tura_pesteri_club").insert(rows);

  if (insertError) {
    throw new Error(`Nu s-au putut salva peșterile: ${insertError.message}`);
  }
}

/** Verifică că id-urile există în registrul activ. */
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
