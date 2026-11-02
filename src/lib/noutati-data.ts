import "server-only";

import { createClient } from "@/lib/supabase/server";
import { createPublicClient } from "@/lib/supabase/public";
import {
  isNoutateCategorie,
  noutatiCategorieFacets,
  noutateCategorieValue,
  noutateDataAfisata,
  type NoutateCategorie,
  type NoutateEntry,
} from "@/lib/noutati";
import { paginatePublicList, PUBLIC_LIST_PAGE_SIZE } from "@/lib/public-list";

function sortNoutati(entries: NoutateEntry[]) {
  return entries.sort(
    (a, b) => noutateDataAfisata(b).getTime() - noutateDataAfisata(a).getTime(),
  );
}

/** Toate noutățile (inclusiv draft) — panou admin, cu sesiune moderator+. */
export async function getNoutatiEntriesAdmin(): Promise<NoutateEntry[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("noutati")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) {
    throw new Error(`Nu s-au putut încărca noutățile: ${error.message}`);
  }

  return sortNoutati(data);
}

export async function getNoutatiEntries(): Promise<NoutateEntry[]> {
  const supabase = createPublicClient();
  const { data, error } = await supabase
    .from("noutati")
    .select("*")
    .eq("publicat", true)
    .order("created_at", { ascending: false });

  if (error) {
    throw new Error(`Nu s-au putut încărca noutățile: ${error.message}`);
  }

  return sortNoutati(data);
}

export async function getLatestNoutateNotice() {
  const supabase = createPublicClient();
  const { data, error } = await supabase
    .from("noutati")
    .select("id, slug, titlu, created_at")
    .eq("publicat", true)
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();

  if (error) {
    throw new Error(`Nu s-a putut încărca ultima noutate: ${error.message}`);
  }

  if (!data) return null;

  const age = Date.now() - new Date(data.created_at).getTime();
  return age >= 0 && age < 14 * 24 * 60 * 60 * 1000 ? data : null;
}

export async function getNoutatiEntriesPage(
  offset: number,
  limit = PUBLIC_LIST_PAGE_SIZE,
  categorie?: NoutateCategorie | null,
) {
  let all = await getNoutatiEntries();
  if (categorie) {
    all = all.filter((entry) => noutateCategorieValue(entry) === categorie);
  }
  return paginatePublicList(all, offset, limit);
}

export async function getNoutatiCategorieFacets() {
  const all = await getNoutatiEntries();
  return noutatiCategorieFacets(all);
}

export function parseNoutatiCategorieFilter(
  raw: string | null,
): NoutateCategorie | null {
  if (!raw?.trim()) {
    return null;
  }
  return isNoutateCategorie(raw) ? raw : null;
}

export async function getNoutateEntryByIdAdmin(
  id: number,
): Promise<NoutateEntry | null> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("noutati")
    .select("*")
    .eq("id", id)
    .maybeSingle();

  if (error) {
    throw new Error(`Nu s-a putut încărca noutatea: ${error.message}`);
  }

  return data;
}

export async function getNoutateEntryById(
  id: number,
): Promise<NoutateEntry | null> {
  const supabase = createPublicClient();
  const { data, error } = await supabase
    .from("noutati")
    .select("*")
    .eq("id", id)
    .eq("publicat", true)
    .maybeSingle();

  if (error) {
    throw new Error(`Nu s-a putut încărca noutatea: ${error.message}`);
  }

  return data;
}

export async function getNoutateEntryBySlug(
  slug: string,
): Promise<NoutateEntry | null> {
  const supabase = createPublicClient();
  const { data, error } = await supabase
    .from("noutati")
    .select("*")
    .eq("slug", slug)
    .eq("publicat", true)
    .maybeSingle();

  if (error) {
    throw new Error(`Nu s-a putut încărca noutatea: ${error.message}`);
  }

  return data;
}

/** Caută după slug; dacă parametrul e numeric, cade pe id (linkuri vechi). */
export async function getNoutateByParam(param: string): Promise<NoutateEntry | null> {
  const bySlug = await getNoutateEntryBySlug(param);
  if (bySlug) {
    return bySlug;
  }

  const id = Number(param);
  if (Number.isInteger(id) && id > 0) {
    return getNoutateEntryById(id);
  }

  return null;
}
