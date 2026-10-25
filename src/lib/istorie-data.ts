import "server-only";

import { createPublicClient } from "@/lib/supabase/public";
import { mergeIstorieIntro, type IstorieEntry, type IstorieSectiuneIntroRow } from "@/lib/istorie";

export async function getIstorieIntroSection(): Promise<IstorieSectiuneIntroRow> {
  const supabase = createPublicClient();
  const { data, error } = await supabase
    .from("istorie_sectiune_intro")
    .select("*")
    .eq("id", 1)
    .maybeSingle();

  if (error) {
    throw new Error(`Nu s-a putut încărca secțiunea de descriere: ${error.message}`);
  }

  return mergeIstorieIntro(data);
}

export async function getIstorieEntries(): Promise<IstorieEntry[]> {
  const supabase = createPublicClient();
  const { data, error } = await supabase
    .from("istorie_club")
    .select("*")
    .order("an", { ascending: false })
    .order("id", { ascending: false });

  if (error) {
    throw new Error(`Nu s-a putut încărca istoria: ${error.message}`);
  }

  return data;
}

export async function getIstorieEntryById(
  id: number,
): Promise<IstorieEntry | null> {
  const supabase = createPublicClient();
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
