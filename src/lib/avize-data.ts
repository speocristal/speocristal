import "server-only";

import type { AvizAn, AvizCavitate } from "@/lib/avize";
import { AVIZE_AN_DEFAULT } from "@/lib/avize";
import { createClient } from "@/lib/supabase/server";

export async function getAvizeAni(): Promise<AvizAn[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("avize_ani")
    .select("*")
    .order("an", { ascending: false });

  if (error) {
    throw new Error(`Nu s-au putut încărca anii de aviz: ${error.message}`);
  }

  return data;
}

export async function getAvizeAniValues(): Promise<number[]> {
  const rows = await getAvizeAni();
  return rows.map((row) => row.an);
}

export async function getAvizeCavitati(an: number): Promise<AvizCavitate[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("avize_cavitati")
    .select("*")
    .eq("an", an)
    .order("ordine", { ascending: true })
    .order("id", { ascending: true });

  if (error) {
    throw new Error(`Nu s-au putut încărca avizele: ${error.message}`);
  }

  return data;
}

export async function getAvizCavitateById(id: number): Promise<AvizCavitate | null> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("avize_cavitati")
    .select("*")
    .eq("id", id)
    .maybeSingle();

  if (error) {
    throw new Error(`Nu s-a putut încărca intrarea: ${error.message}`);
  }

  return data;
}

export async function ensureAvizAnExists(an: number): Promise<boolean> {
  const supabase = await createClient();
  const { data, error } = await supabase.from("avize_ani").select("an").eq("an", an).maybeSingle();

  if (error) {
    throw new Error(`Nu s-a putut verifica anul: ${error.message}`);
  }

  return data != null;
}

export async function getDefaultAvizAn(): Promise<number> {
  const years = await getAvizeAniValues();
  if (years.includes(AVIZE_AN_DEFAULT)) {
    return AVIZE_AN_DEFAULT;
  }
  return years[0] ?? AVIZE_AN_DEFAULT;
}

export async function getAvizeCountsByAn(years: number[]): Promise<Record<number, number>> {
  if (years.length === 0) {
    return {};
  }

  const supabase = await createClient();
  const pairs = await Promise.all(
    years.map(async (an) => {
      const { count, error } = await supabase
        .from("avize_cavitati")
        .select("*", { count: "exact", head: true })
        .eq("an", an);
      return [an, error ? 0 : count ?? 0] as const;
    }),
  );

  return Object.fromEntries(pairs);
}