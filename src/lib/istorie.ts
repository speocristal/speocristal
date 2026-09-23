import { createClient } from "@/lib/supabase/server";
import type { Tables } from "@/lib/supabase/database.types";

export type IstorieEntry = Tables<"istorie_club">;

export const ISTORIE_PUBLIC_PATH = "/istorie";
export const ISTORIE_ADMIN_PATH = "/admin/istorie";

export function formatAn(an: number, anSfarsit: number | null) {
  return anSfarsit ? `${an}–${anSfarsit}` : String(an);
}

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
