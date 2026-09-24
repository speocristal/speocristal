import "server-only";

import { createClient } from "@/lib/supabase/server";
import type { IstorieEntry } from "@/lib/istorie";

export async function getIstorieEntries(): Promise<IstorieEntry[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("istorie_club")
    .select("*")
    .order("an", { ascending: true });

  if (error) {
    throw new Error(`Nu s-a putut încărca istoria: ${error.message}`);
  }

  return data;
}

export async function getIstorieEntryById(
  id: number,
): Promise<IstorieEntry | null> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("istorie_club")
    .select("*")
    .eq("id", id)
    .maybeSingle();

  if (error) {
    throw new Error(`Nu s-a putut încărca intrarea: ${error.message}`);
  }

  return data;
}
