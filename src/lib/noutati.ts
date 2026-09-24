import { createClient } from "@/lib/supabase/server";
import type { Tables } from "@/lib/supabase/database.types";

export type NoutateEntry = Tables<"noutati">;

export const NOUTATI_PUBLIC_PATH = "/noutati";
export const NOUTATI_ADMIN_PATH = "/admin/noutati";

export async function getNoutatiEntries(): Promise<NoutateEntry[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("noutati")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) {
    throw new Error(`Nu s-au putut încărca noutățile: ${error.message}`);
  }

  return data;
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
