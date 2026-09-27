import "server-only";

import { createClient } from "@/lib/supabase/server";
import {
  noutateDataAfisata,
  type NoutateEntry,
} from "@/lib/noutati";
import { paginatePublicList, PUBLIC_LIST_PAGE_SIZE } from "@/lib/public-list";

export async function getNoutatiEntries(): Promise<NoutateEntry[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("noutati")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) {
    throw new Error(`Nu s-au putut încărca noutățile: ${error.message}`);
  }

  return data.sort(
    (a, b) => noutateDataAfisata(b).getTime() - noutateDataAfisata(a).getTime(),
  );
}

export async function getNoutatiEntriesPage(
  offset: number,
  limit = PUBLIC_LIST_PAGE_SIZE,
) {
  const all = await getNoutatiEntries();
  return paginatePublicList(all, offset, limit);
}

export async function getNoutateEntryById(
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

export async function getNoutateEntryBySlug(
  slug: string,
): Promise<NoutateEntry | null> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("noutati")
    .select("*")
    .eq("slug", slug)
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
