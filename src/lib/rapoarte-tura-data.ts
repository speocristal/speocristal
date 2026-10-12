import "server-only";

import { createClient } from "@/lib/supabase/server";
import type { RaportTuraEntry } from "@/lib/rapoarte-tura";

export async function getRapoarteTuraEntries(): Promise<RaportTuraEntry[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("rapoarte_tura")
    .select("*")
    .is("sters_la", null)
    .order("data_inceput", { ascending: false })
    .order("nr", { ascending: false });

  if (error) {
    throw new Error(`Nu s-au putut încărca rapoartele: ${error.message}`);
  }

  return data;
}

export async function getRapoarteTuraSterse(): Promise<RaportTuraEntry[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("rapoarte_tura")
    .select("*")
    .not("sters_la", "is", null)
    .order("sters_la", { ascending: false });

  if (error) {
    throw new Error(`Nu s-au putut încărca rapoartele șterse: ${error.message}`);
  }

  return data;
}

export async function getRaportTuraEntryById(id: number): Promise<RaportTuraEntry | null> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("rapoarte_tura")
    .select("*")
    .eq("id", id)
    .is("sters_la", null)
    .maybeSingle();

  if (error) {
    throw new Error(`Nu s-a putut încărca raportul: ${error.message}`);
  }

  return data;
}

export async function getNextRaportTuraNr(): Promise<number> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("rapoarte_tura")
    .select("nr")
    .is("sters_la", null)
    .order("nr", { ascending: false })
    .limit(1)
    .maybeSingle();

  if (error) {
    throw new Error(`Nu s-a putut determina numărul următor: ${error.message}`);
  }

  const { data: deletedMax, error: deletedError } = await supabase
    .from("rapoarte_tura")
    .select("nr")
    .not("sters_la", "is", null)
    .order("nr", { ascending: false })
    .limit(1)
    .maybeSingle();

  if (deletedError) {
    throw new Error(`Nu s-a putut determina numărul următor: ${deletedError.message}`);
  }

  const maxNr = Math.max(data?.nr ?? 0, deletedMax?.nr ?? 0);
  return maxNr + 1;
}
