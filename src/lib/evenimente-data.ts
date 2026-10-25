import "server-only";

import type { EvenimentEntry } from "@/lib/evenimente";
import { createClient } from "@/lib/supabase/server";
import { createPublicClient } from "@/lib/supabase/public";

export async function getEvenimenteEntriesAdmin(): Promise<EvenimentEntry[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("evenimente")
    .select("*")
    .order("data_inceput", { ascending: false })
    .order("ora_inceput", { ascending: false });

  if (error) {
    throw new Error(`Nu s-au putut încărca evenimentele: ${error.message}`);
  }

  return data;
}

export async function getEvenimentePublic(): Promise<EvenimentEntry[]> {
  const supabase = createPublicClient();
  const { data, error } = await supabase
    .from("evenimente")
    .select("*")
    .eq("publicat", true)
    .order("data_inceput", { ascending: false })
    .order("ora_inceput", { ascending: false });

  if (error) {
    throw new Error(`Nu s-au putut încărca evenimentele: ${error.message}`);
  }

  return data;
}

export async function getEvenimentEntryById(id: number): Promise<EvenimentEntry | null> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("evenimente")
    .select("*")
    .eq("id", id)
    .maybeSingle();

  if (error) {
    throw new Error(`Nu s-a putut încărca evenimentul: ${error.message}`);
  }

  return data;
}

export async function getEvenimentEntryBySlug(slug: string): Promise<EvenimentEntry | null> {
  const supabase = createPublicClient();
  const { data, error } = await supabase
    .from("evenimente")
    .select("*")
    .eq("slug", slug)
    .eq("publicat", true)
    .maybeSingle();

  if (error) {
    throw new Error(`Nu s-a putut încărca evenimentul: ${error.message}`);
  }

  return data;
}

/** Slug public; dacă parametrul e numeric, caută după id (admin / linkuri vechi). */
export async function getEvenimentByParam(param: string): Promise<EvenimentEntry | null> {
  const bySlug = await getEvenimentEntryBySlug(param);
  if (bySlug) {
    return bySlug;
  }

  const id = Number(param);
  if (!Number.isInteger(id) || id <= 0) {
    return null;
  }

  const supabase = createPublicClient();
  const { data, error } = await supabase
    .from("evenimente")
    .select("*")
    .eq("id", id)
    .eq("publicat", true)
    .maybeSingle();

  if (error) {
    throw new Error(`Nu s-a putut încărca evenimentul: ${error.message}`);
  }

  return data;
}
