import "server-only";

import { createClient } from "@/lib/supabase/server";
import type { ArticolMembruEntry } from "@/lib/articol-membru";

export async function getArticoleMembruEntries(): Promise<ArticolMembruEntry[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("articole_membru")
    .select("*")
    .is("sters_la", null)
    .order("data_articol", { ascending: false })
    .order("id", { ascending: false });

  if (error) {
    throw new Error(`Nu s-au putut încărca articolele: ${error.message}`);
  }

  return data;
}

export async function getArticolMembruById(id: number): Promise<ArticolMembruEntry | null> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("articole_membru")
    .select("*")
    .eq("id", id)
    .is("sters_la", null)
    .maybeSingle();

  if (error) {
    throw new Error(`Nu s-a putut încărca articolul: ${error.message}`);
  }

  return data;
}

export async function getArticoleMembruSterse(): Promise<ArticolMembruEntry[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("articole_membru")
    .select("*")
    .not("sters_la", "is", null)
    .order("sters_la", { ascending: false })
    .order("id", { ascending: false });

  if (error) {
    throw new Error(`Nu s-au putut încărca articolele șterse: ${error.message}`);
  }

  return data;
}