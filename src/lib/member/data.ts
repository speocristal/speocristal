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

export async function getMembriForAdmin(): Promise<MembruRow[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("membri")
    .select("id, email, status, cerut_la, aprobat_la, nume, prenume, telefon")
    .order("cerut_la", { ascending: false });

  if (error) {
    throw error;
  }

  return (data ?? []).map((row) => ({
    id: row.id,
    email: row.email,
    status: row.status as MemberStatus,
    cerutLa: row.cerut_la,
    aprobatLa: row.aprobat_la,
    nume: row.nume,
    prenume: row.prenume,
    telefon: row.telefon,
  }));
}
