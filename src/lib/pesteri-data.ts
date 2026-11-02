import "server-only";

import { createClient } from "@/lib/supabase/server";
import { createPublicClient } from "@/lib/supabase/public";
import type { PesteraEntry } from "@/lib/pesteri";
import { paginatePublicList, PUBLIC_LIST_PAGE_SIZE } from "@/lib/public-list";

export async function getPesteriEntries(): Promise<PesteraEntry[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("pesteri")
    .select("*")
    .order("ordine", { ascending: true })
    .order("id", { ascending: true });

  if (error) {
    throw new Error(`Nu s-au putut încărca peșterile: ${error.message}`);
  }

  return data;
}

/** Listă publică (anon, fără cookies) — vezi `createPublicClient`. */
async function getPesteriEntriesPublic(): Promise<PesteraEntry[]> {
  const supabase = createPublicClient();
  const { data, error } = await supabase
    .from("pesteri")
    .select("*")
    .eq("publicat", true)
    .order("ordine", { ascending: true })
    .order("id", { ascending: true });

  if (error) {
    throw new Error(`Nu s-au putut încărca peșterile: ${error.message}`);
  }

  return data;
}

export async function getPesteriEntriesPage(
  offset: number,
  limit = PUBLIC_LIST_PAGE_SIZE,
) {
  const all = await getPesteriEntriesPublic();
  return paginatePublicList(all, offset, limit);
}

export async function getNextPesteraOrdine(): Promise<number> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("pesteri")
    .select("ordine")
    .order("ordine", { ascending: false })
    .limit(1)
    .maybeSingle();

  if (error) {
    throw new Error(`Nu s-a putut determina ordinea: ${error.message}`);
  }

  return (data?.ordine ?? 0) + 1;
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

/** Pagina publică a peșterii: slug, iar dacă e numeric cade pe id (linkuri vechi). */
export async function getPesteraByParam(param: string): Promise<PesteraEntry | null> {
  const supabase = createPublicClient();

  const { data: bySlug, error: slugError } = await supabase
    .from("pesteri")
    .select("*")
    .eq("slug", param)
    .eq("publicat", true)
    .maybeSingle();

  if (slugError) {
    throw new Error(`Nu s-a putut încărca peștera: ${slugError.message}`);
  }
  if (bySlug) {
    return bySlug;
  }

  const id = Number(param);
  if (!Number.isInteger(id) || id <= 0) {
    return null;
  }

  const { data, error } = await supabase
    .from("pesteri")
    .select("*")
    .eq("id", id)
    .eq("publicat", true)
    .maybeSingle();

  if (error) {
    throw new Error(`Nu s-a putut încărca peștera: ${error.message}`);
  }

  return data;
}
