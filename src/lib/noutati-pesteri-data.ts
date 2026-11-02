import "server-only";

import { createClient } from "@/lib/supabase/server";
import { createPublicClient } from "@/lib/supabase/public";
import { noutateDataAfisata, type NoutateEntry } from "@/lib/noutati";
import type { PesteraEntry } from "@/lib/pesteri";

/** Număr de peșteri legate per noutate (pentru listă admin). */
export async function getPesteraCountsForNoutati(
  noutateIds: number[],
): Promise<Map<number, number>> {
  const counts = new Map<number, number>();
  if (noutateIds.length === 0) {
    return counts;
  }

  const supabase = createPublicClient();
  const { data, error } = await supabase
    .from("noutati_pesteri")
    .select("noutate_id")
    .in("noutate_id", noutateIds);

  if (error) {
    throw new Error(`Nu s-au putut încărca legăturile cu peșteri: ${error.message}`);
  }

  for (const row of data) {
    counts.set(row.noutate_id, (counts.get(row.noutate_id) ?? 0) + 1);
  }

  return counts;
}

export async function getPesteraIdsForNoutate(noutateId: number): Promise<number[]> {
  const supabase = createPublicClient();
  const { data, error } = await supabase
    .from("noutati_pesteri")
    .select("pestera_id")
    .eq("noutate_id", noutateId);

  if (error) {
    throw new Error(`Nu s-au putut încărca peșterile legate: ${error.message}`);
  }

  return data.map((row) => row.pestera_id);
}

export async function getPesteriForNoutate(noutateId: number): Promise<PesteraEntry[]> {
  const ids = await getPesteraIdsForNoutate(noutateId);
  if (ids.length === 0) {
    return [];
  }

  const supabase = createPublicClient();
  const { data, error } = await supabase
    .from("pesteri")
    .select("*")
    .in("id", ids)
    .eq("publicat", true);

  if (error) {
    throw new Error(`Nu s-au putut încărca peșterile legate: ${error.message}`);
  }

  return data.sort((a, b) => a.titlu.localeCompare(b.titlu, "ro"));
}

export async function getNoutatiForPestera(pesteraId: number): Promise<NoutateEntry[]> {
  const supabase = createPublicClient();
  const { data: links, error: linkError } = await supabase
    .from("noutati_pesteri")
    .select("noutate_id")
    .eq("pestera_id", pesteraId);

  if (linkError) {
    throw new Error(`Nu s-au putut încărca noutățile legate: ${linkError.message}`);
  }

  const ids = links.map((row) => row.noutate_id);
  if (ids.length === 0) {
    return [];
  }

  const { data, error } = await supabase
    .from("noutati")
    .select("*")
    .in("id", ids)
    .eq("publicat", true);

  if (error) {
    throw new Error(`Nu s-au putut încărca noutățile legate: ${error.message}`);
  }

  return data.sort(
    (a, b) => noutateDataAfisata(b).getTime() - noutateDataAfisata(a).getTime(),
  );
}

/** Înlocuiește legăturile unei noutăți cu setul dat (validat în acțiune). */
export async function setNoutatePesteri(noutateId: number, pesteraIds: number[]) {
  const supabase = await createClient();

  const { error: deleteError } = await supabase
    .from("noutati_pesteri")
    .delete()
    .eq("noutate_id", noutateId);

  if (deleteError) {
    throw new Error(`Nu s-au putut actualiza peșterile: ${deleteError.message}`);
  }

  if (pesteraIds.length === 0) {
    return;
  }

  const rows = pesteraIds.map((pestera_id) => ({ noutate_id: noutateId, pestera_id }));
  const { error: insertError } = await supabase.from("noutati_pesteri").insert(rows);

  if (insertError) {
    throw new Error(`Nu s-au putut salva peșterile: ${insertError.message}`);
  }
}
