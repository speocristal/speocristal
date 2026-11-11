import "server-only";

import { createClient } from "@/lib/supabase/server";
import type { MemberStatus } from "@/lib/member/auth";

export type MembruRow = {
  id: string;
  userId: string | null;
  email: string;
  status: MemberStatus;
  cerutLa: string;
  aprobatLa: string | null;
  nume: string | null;
  prenume: string | null;
  telefon: string | null;
  avatarUrl: string | null;
  descriere: string | null;
};

export type MembruProfileRow = MembruRow;

/** Toți membrii din registru — inclusiv suspendați (doar administrator, via RLS). */
export async function getMembriForAdmin(): Promise<MembruRow[]> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("membri")
    .select(
      "id, user_id, email, status, cerut_la, aprobat_la, nume, prenume, telefon, avatar_url, descriere",
    )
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
  id: string;
  userId: string | null;
  prenume: string | null;
  nume: string | null;
  email: string;
  telefon: string | null;
  activ: boolean;
  avatarUrl: string | null;
  descriere: string | null;
};

export async function getMembruById(id: string): Promise<MembruProfileRow | null> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("membri")
    .select(
      "id, user_id, email, status, cerut_la, aprobat_la, nume, prenume, telefon, avatar_url, descriere",
    )
    .eq("id", id)
    .maybeSingle();

  if (error || !data) {
    return null;
  }

  return mapMembruRow(data);
}

/** Director club — activi + inactivi (suspendat), nume / email / telefon. */
export async function getMembriDirectorClub(): Promise<MembruDirectorRow[]> {
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("membri_director_club");

  if (error) {
    throw error;
  }

  return (data ?? []).map((row) => ({
    id: row.id,
    userId: row.user_id ?? null,
    prenume: row.prenume,
    nume: row.nume,
    email: row.email,
    telefon: row.telefon,
    activ: row.activ ?? true,
    avatarUrl: row.avatar_url?.trim() ? row.avatar_url.trim() : null,
    descriere: row.descriere?.trim() ? row.descriere.trim() : null,
  }));
}

function mapMembruRow(row: {
  id: string;
  user_id?: string | null;
  email: string;
  status: string;
  cerut_la: string;
  aprobat_la: string | null;
  nume: string | null;
  prenume: string | null;
  telefon: string | null;
  avatar_url?: string | null;
  descriere?: string | null;
}): MembruRow {
  return {
    id: row.id,
    userId: row.user_id ?? null,
    email: row.email,
    status: row.status as MemberStatus,
    cerutLa: row.cerut_la,
    aprobatLa: row.aprobat_la,
    nume: row.nume,
    prenume: row.prenume,
    telefon: row.telefon,
    avatarUrl: row.avatar_url?.trim() ? row.avatar_url.trim() : null,
    descriere: row.descriere?.trim() ? row.descriere.trim() : null,
  };
}

async function fetchMembriRows(): Promise<MembruRow[]> {
  const supabase = await createClient();

  const { data: rpcData, error: rpcError } = await supabase.rpc(
    "membri_lista_pentru_rapoarte",
  );

  if (!rpcError && rpcData && rpcData.length > 0) {
    return rpcData.map(mapMembruRow);
  }

  const { data: director, error: directorError } = await supabase.rpc("membri_director_club");
  if (!directorError && director && director.length > 0) {
    return director
      .filter((row) => row.activ)
      .map((row) => ({
        id: row.id,
        userId: row.user_id ?? null,
        email: row.email,
        status: "approved" as MemberStatus,
        cerutLa: "",
        aprobatLa: null,
        nume: row.nume,
        prenume: row.prenume,
        telefon: row.telefon,
        avatarUrl: row.avatar_url?.trim() ? row.avatar_url.trim() : null,
        descriere: row.descriere?.trim() ? row.descriere.trim() : null,
      }));
  }

  const { data, error } = await supabase
    .from("membri")
    .select(
      "id, user_id, email, status, cerut_la, aprobat_la, nume, prenume, telefon, avatar_url, descriere",
    )
    .eq("status", "approved")
    .order("cerut_la", { ascending: false });

  if (error) {
    throw rpcError ?? error;
  }

  return (data ?? []).map(mapMembruRow);
}
