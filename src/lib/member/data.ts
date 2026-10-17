import "server-only";

import { createClient } from "@/lib/supabase/server";
import type { MemberStatus } from "@/lib/member/auth";

export type MembruRow = {
  id: string;
  email: string;
  status: MemberStatus;
  cerutLa: string;
  aprobatLa: string | null;
  nume: string | null;
  prenume: string | null;
  telefon: string | null;
};

/** Toți membrii din registru — inclusiv suspendați (doar administrator, via RLS). */
export async function getMembriForAdmin(): Promise<MembruRow[]> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("membri")
    .select("id, email, status, cerut_la, aprobat_la, nume, prenume, telefon")
    .order("cerut_la", { ascending: false });

  if (error) {
    throw error;
  }

  return (data ?? []).map(mapMembruRow);
}

/** Toți membrii din registru — filtrarea pentru raport e în membriToPickerOptions. */
export async function getMembriForRapoartePicker(): Promise<MembruRow[]> {
  return fetchMembriRows();
}

export type MembruDirectorRow = {
  prenume: string | null;
  nume: string | null;
  email: string;
  telefon: string | null;
  activ: boolean;
};

/** Director club — activi + inactivi (suspendat), nume / email / telefon. */
export async function getMembriDirectorClub(): Promise<MembruDirectorRow[]> {
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("membri_director_club");

  if (error) {
    throw error;
  }

  return (data ?? []).map((row) => ({
    prenume: row.prenume,
    nume: row.nume,
    email: row.email,
    telefon: row.telefon,
    activ: row.activ ?? true,
  }));
}

function mapMembruRow(row: {
  id: string;
  email: string;
  status: string;
  cerut_la: string;
  aprobat_la: string | null;
  nume: string | null;
  prenume: string | null;
  telefon: string | null;
}): MembruRow {
  return {
    id: row.id,
    email: row.email,
    status: row.status as MemberStatus,
    cerutLa: row.cerut_la,
    aprobatLa: row.aprobat_la,
    nume: row.nume,
    prenume: row.prenume,
    telefon: row.telefon,
  };
}

async function fetchMembriRows(): Promise<MembruRow[]> {
  const supabase = await createClient();

  const { data: rpcData, error: rpcError } = await supabase.rpc(
    "membri_lista_pentru_rapoarte",
  );

  if (!rpcError && rpcData) {
    return rpcData.map(mapMembruRow);
  }

  const { data, error } = await supabase
    .from("membri")
    .select("id, email, status, cerut_la, aprobat_la, nume, prenume, telefon")
    .eq("status", "approved")
    .order("cerut_la", { ascending: false });

  if (error) {
    throw rpcError ?? error;
  }

  return (data ?? []).map(mapMembruRow);
}
