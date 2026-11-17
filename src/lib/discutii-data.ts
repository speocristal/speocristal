import "server-only";

import { createClient } from "@/lib/supabase/server";
import type { DiscutieComentariu, DiscutieTema } from "@/lib/discutii";

export type DiscutieTemaListRow = DiscutieTema & {
  comentarii_count: number;
  ultimul_mesaj: string | null;
};

export async function getDiscutiiTeme(): Promise<DiscutieTemaListRow[]> {
  const supabase = await createClient();
  const { data: teme, error } = await supabase
    .from("discutii_teme")
    .select("*")
    .order("ultimul_comentariu_la", { ascending: false })
    .order("id", { ascending: false });

  if (error) {
    throw new Error(`Nu s-au putut încărca discuțiile: ${error.message}`);
  }

  const rows = teme ?? [];
  if (rows.length === 0) {
    return [];
  }

  const { data: comentarii, error: countError } = await supabase
    .from("discutii_comentarii")
    .select("tema_id, continut, created_at, id")
    .order("created_at", { ascending: true })
    .order("id", { ascending: true });

  if (countError) {
    throw new Error(`Nu s-au putut încărca discuțiile: ${countError.message}`);
  }

  const counts = new Map<number, number>();
  const lastMessages = new Map<number, string>();
  for (const row of comentarii ?? []) {
    counts.set(row.tema_id, (counts.get(row.tema_id) ?? 0) + 1);
    lastMessages.set(row.tema_id, row.continut);
  }

  return rows.map((tema) => ({
    ...tema,
    comentarii_count: counts.get(tema.id) ?? 0,
    ultimul_mesaj: lastMessages.get(tema.id) ?? null,
  }));
}

export async function getDiscutieTemaById(id: number): Promise<DiscutieTema | null> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("discutii_teme")
    .select("*")
    .eq("id", id)
    .maybeSingle();

  if (error) {
    throw new Error(`Nu s-a putut încărca discuția: ${error.message}`);
  }

  return data;
}

export async function getComentariiForDiscutieTema(
  temaId: number,
): Promise<DiscutieComentariu[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("discutii_comentarii")
    .select("*")
    .eq("tema_id", temaId)
    .order("created_at", { ascending: true })
    .order("id", { ascending: true });

  if (error) {
    throw new Error(`Nu s-au putut încărca comentariile: ${error.message}`);
  }

  return data ?? [];
}