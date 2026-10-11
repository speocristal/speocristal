import "server-only";

import type { Json } from "@/lib/supabase/database.types";
import { stripHtml } from "@/lib/noutati";
import { createClient } from "@/lib/supabase/server";

export type EntitateContinut = "noutate" | "pestera";

export type VersiuneContinut = {
  id: number;
  entitate: EntitateContinut;
  entitateId: number;
  titlu: string;
  rezumat: string | null;
  creatLa: string;
  creatDeEmail: string | null;
};

const dateFormatter = new Intl.DateTimeFormat("ro-RO", {
  day: "numeric",
  month: "long",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
});

export function formatVersiuneDate(iso: string) {
  return dateFormatter.format(new Date(iso));
}

function titluDinSnapshot(snapshot: Json) {
  if (!snapshot || typeof snapshot !== "object" || Array.isArray(snapshot)) {
    return "Fără titlu";
  }
  const rand = snapshot.rand;
  if (!rand || typeof rand !== "object" || Array.isArray(rand)) {
    return "Fără titlu";
  }
  return typeof rand.titlu === "string" && rand.titlu.trim() ? rand.titlu : "Fără titlu";
}

function rezumatDinSnapshot(snapshot: Json, entitate: EntitateContinut) {
  if (!snapshot || typeof snapshot !== "object" || Array.isArray(snapshot)) {
    return null;
  }
  const rand = snapshot.rand;
  if (!rand || typeof rand !== "object" || Array.isArray(rand)) {
    return null;
  }
  const rezumat =
    typeof rand.rezumat === "string" && rand.rezumat.trim() ? rand.rezumat.trim() : null;
  if (rezumat) {
    return rezumat;
  }
  const html =
    entitate === "noutate"
      ? typeof rand.continut === "string"
        ? rand.continut
        : ""
      : typeof rand.descriere === "string"
        ? rand.descriere
        : "";
  const flat = stripHtml(html).replace(/\s+/g, " ").trim();
  if (!flat) {
    return null;
  }
  return flat.length <= 120 ? flat : `${flat.slice(0, 117).trimEnd()}…`;
}

function asEntitate(value: string): EntitateContinut {
  if (value === "noutate" || value === "pestera") {
    return value;
  }
  throw new Error("Tip de versiune necunoscut.");
}

function mapVersiune(row: {
  id: number;
  entitate: string;
  entitate_id: number;
  snapshot: Json;
  creat_la: string;
  creat_de_email: string | null;
}): VersiuneContinut {
  return {
    id: Number(row.id),
    entitate: asEntitate(row.entitate),
    entitateId: Number(row.entitate_id),
    titlu: titluDinSnapshot(row.snapshot),
    rezumat: rezumatDinSnapshot(row.snapshot, asEntitate(row.entitate)),
    creatLa: row.creat_la,
    creatDeEmail: row.creat_de_email,
  };
}

export async function getVersiuniAnterioare(
  entitate: EntitateContinut,
  entitateId: number,
): Promise<VersiuneContinut[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("versiuni_continut")
    .select("id, entitate, entitate_id, snapshot, creat_la, creat_de_email")
    .eq("entitate", entitate)
    .eq("entitate_id", entitateId)
    .order("creat_la", { ascending: false })
    .order("id", { ascending: false })
    .limit(2);

  if (error) {
    throw new Error(`Nu s-au putut încărca versiunile: ${error.message}`);
  }

  return data.map(mapVersiune);
}

/** Cea mai nouă variantă pentru intrările care nu mai există în tabelul live. */
export async function getVersiuniSterse(entitate: EntitateContinut): Promise<VersiuneContinut[]> {
  const supabase = await createClient();
  const liveTable = entitate === "noutate" ? "noutati" : "pesteri";

  const [versionsResult, liveResult] = await Promise.all([
    supabase
      .from("versiuni_continut")
      .select("id, entitate, entitate_id, snapshot, creat_la, creat_de_email")
      .eq("entitate", entitate)
      .order("creat_la", { ascending: false })
      .order("id", { ascending: false }),
    supabase.from(liveTable).select("id"),
  ]);

  if (versionsResult.error) {
    throw new Error(`Nu s-au putut încărca versiunile: ${versionsResult.error.message}`);
  }
  if (liveResult.error) {
    throw new Error(`Nu s-au putut încărca intrările: ${liveResult.error.message}`);
  }

  const liveIds = new Set(liveResult.data.map((row) => row.id));
  const seen = new Set<number>();
  const deleted: VersiuneContinut[] = [];

  for (const row of versionsResult.data) {
    const entitateId = Number(row.entitate_id);
    if (liveIds.has(entitateId) || seen.has(entitateId)) {
      continue;
    }
    seen.add(entitateId);
    deleted.push(mapVersiune(row));
  }

  return deleted;
}
