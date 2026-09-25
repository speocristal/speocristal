import "server-only";

import { createClient } from "@/lib/supabase/server";
import type { PesteraEntry } from "@/lib/pesteri";

export async function getPesteriEntries(): Promise<PesteraEntry[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("pesteri")
    .select("*")
    .order("titlu", { ascending: true });

  if (error) {
    throw new Error(`Nu s-au putut încărca peșterile: ${error.message}`);
  }

  return data;
}

export async function getPesteraEntryById(id: number): Promise<PesteraEntry | null> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("pesteri")
    .select("*")
    .eq("id", id)
    .maybeSingle();

  if (error) {
    throw new Error(`Nu s-a putut încărca peștera: ${error.message}`);
  }

  return data;
}

export async function getPesteraEntryBySlug(slug: string): Promise<PesteraEntry | null> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("pesteri")
    .select("*")
    .eq("slug", slug)
    .maybeSingle();

  if (error) {
    throw new Error(`Nu s-a putut încărca peștera: ${error.message}`);
  }

  return data;
}

export async function getPesteraByParam(param: string): Promise<PesteraEntry | null> {
  const bySlug = await getPesteraEntryBySlug(param);
  if (bySlug) {
    return bySlug;
  }

  const id = Number(param);
  if (Number.isInteger(id) && id > 0) {
    return getPesteraEntryById(id);
  }

  return null;
}
