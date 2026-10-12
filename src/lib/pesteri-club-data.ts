import "server-only";

import { createClient } from "@/lib/supabase/server";
import type { PesteraClubEntry } from "@/lib/pesteri-club";

export async function getPesteriClubEntries(): Promise<PesteraClubEntry[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("pesteri_club")
    .select("*")
    .is("sters_la", null)
    .order("nume", { ascending: true });

  if (error) {
    throw new Error(`Nu s-au putut încărca intrările: ${error.message}`);
  }

  return data;
}

export async function getPesteriClubSterse(): Promise<PesteraClubEntry[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("pesteri_club")
    .select("*")
    .not("sters_la", "is", null)
    .order("sters_la", { ascending: false });

  if (error) {
    throw new Error(`Nu s-au putut încărca intrările șterse: ${error.message}`);
  }

  return data;
}

export async function getPesteraClubEntryById(id: number): Promise<PesteraClubEntry | null> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("pesteri_club")
    .select("*")
    .eq("id", id)
    .is("sters_la", null)
    .maybeSingle();

  if (error) {
    throw new Error(`Nu s-a putut încărca intrarea: ${error.message}`);
  }

  return data;
}
