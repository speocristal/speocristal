import "server-only";

import type { AvizAn, AvizCavitate } from "@/lib/avize";
import { AVIZE_AN_DEFAULT } from "@/lib/avize";
import { createClient } from "@/lib/supabase/server";

export type AvizCerereIstoricRow = {
  id: number;
  autor: string;
  trimisaDeEmail: string;
  destinatar: string;
  contacte: unknown;
  mesaj: string;
  resendId: string | null;
  trimisaLa: string;
  intrariInainte: number;
  intrariDupa: number;
};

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

export async function getAvizeCavitatiByIds(ids: number[]): Promise<AvizCavitate[]> {
  const uniqueIds = [...new Set(ids)].filter((id) => Number.isInteger(id) && id > 0);
  if (uniqueIds.length === 0) {
    return [];
  }

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("avize_cavitati")
    .select("*")
    .in("id", uniqueIds)
    .order("ordine", { ascending: true })
    .order("id", { ascending: true });

  if (error) {
    throw new Error(`Nu s-au putut verifica intrările selectate: ${error.message}`);
  }

  return data;
}

export async function getAvizCereriIstoric(
  avizCavitateId: number,
): Promise<AvizCerereIstoricRow[]> {
  const supabase = await createClient();
  const { data: links, error: linksError } = await supabase
    .from("avize_cereri_cavitati")
    .select("cerere_id, intrari_inainte, intrari_dupa")
    .eq("aviz_cavitate_id", avizCavitateId);

  if (linksError) {
    throw new Error(`Nu s-a putut încărca istoricul cererilor: ${linksError.message}`);
  }
  if (links.length === 0) {
    return [];
  }

  const requestIds = links.map((link) => link.cerere_id);
  const { data: requests, error: requestsError } = await supabase
    .from("avize_cereri")
    .select(
      "id, autor, trimisa_de_email, destinatar, contacte, mesaj, resend_id, trimisa_la",
    )
    .in("id", requestIds)
    .order("trimisa_la", { ascending: false });

  if (requestsError) {
    throw new Error(`Nu s-a putut încărca istoricul cererilor: ${requestsError.message}`);
  }

  const linkByRequestId = new Map(links.map((link) => [link.cerere_id, link]));
  return requests.flatMap((request) => {
    const link = linkByRequestId.get(request.id);
    if (!link) {
      return [];
    }
    return [
      {
        id: request.id,
        autor: request.autor,
        trimisaDeEmail: request.trimisa_de_email,
        destinatar: request.destinatar,
        contacte: request.contacte,
        mesaj: request.mesaj,
        resendId: request.resend_id,
        trimisaLa: request.trimisa_la,
        intrariInainte: link.intrari_inainte,
        intrariDupa: link.intrari_dupa,
      },
    ];
  });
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