"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import {
  requireAdmin,
  requireAdministrator,
  requireCanDeleteClubEntries,
} from "@/lib/admin/auth";
import { slugifyTitlu } from "@/lib/noutati";
import {
  pesteraClubSlugForNume,
  PESTERI_CLUB_ADMIN_PATH,
  PESTERI_CLUB_LIMITS,
} from "@/lib/pesteri-club";
import { createClient } from "@/lib/supabase/server";
import type { TablesInsert } from "@/lib/supabase/database.types";

export type PesteraClubFormValues = { nume: string };

export type PesteraClubFormState =
  | {
      error?: string;
      fieldErrors?: Partial<Record<"nume", string>>;
      values?: PesteraClubFormValues;
    }
  | undefined;

function parseForm(formData: FormData) {
  const values: PesteraClubFormValues = {
    nume: String(formData.get("nume") ?? "").trim(),
  };
  const fieldErrors: NonNullable<PesteraClubFormState>["fieldErrors"] = {};

  if (!values.nume) {
    fieldErrors.nume = "Numele este obligatoriu.";
  } else if (values.nume.length > PESTERI_CLUB_LIMITS.nume) {
    fieldErrors.nume = `Max. ${PESTERI_CLUB_LIMITS.nume} caractere.`;
  }

  const slug = pesteraClubSlugForNume(values.nume);
  if (values.nume && !slugifyTitlu(values.nume)) {
    fieldErrors.nume = "Numele trebuie să conțină litere sau cifre.";
  }

  const data: TablesInsert<"pesteri_club"> | null = values.nume
    ? { nume: values.nume, slug }
    : null;

  return {
    values,
    fieldErrors,
    hasErrors: Object.keys(fieldErrors).length > 0,
    data,
  };
}

function revalidateAll() {
  revalidatePath(PESTERI_CLUB_ADMIN_PATH, "layout");
  revalidatePath(`${PESTERI_CLUB_ADMIN_PATH}/sterse`, "page");
  revalidatePath("/admin/rapoarte", "layout");
  revalidatePath("/admin");
}

export type PesteraClubQuickResult =
  | { ok: true; pestera: { id: number; nume: string; slug: string } }
  | { ok: false; error: string; fieldError?: string };

/** Creează peșteră în registru fără redirect (ex. din formular raport). */
export async function createPesteraClubQuick(numeRaw: string): Promise<PesteraClubQuickResult> {
  await requireAdmin();

  const formData = new FormData();
  formData.set("nume", numeRaw);
  const parsed = parseForm(formData);

  if (parsed.hasErrors || !parsed.data) {
    const msg = parsed.fieldErrors?.nume ?? "Numele peșterii nu este valid.";
    return { ok: false, error: msg, fieldError: parsed.fieldErrors?.nume };
  }

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("pesteri_club")
    .insert(parsed.data)
    .select("id, nume, slug")
    .single();

  if (error) {
    return { ok: false, error: saveError(error) };
  }

  revalidateAll();
  return { ok: true, pestera: data };
}

function saveError(error: { code?: string; message: string }) {
  if (error.code === "23505") {
    return "Există deja o intrare cu un nume similar (slug duplicat).";
  }
  return `Nu s-a putut salva: ${error.message}`;
}

export async function createPesteraClubEntry(
  _previous: PesteraClubFormState,
  formData: FormData,
): Promise<PesteraClubFormState> {
  await requireAdmin();
  const parsed = parseForm(formData);
  if (parsed.hasErrors || !parsed.data) {
    return { fieldErrors: parsed.fieldErrors, values: parsed.values };
  }

  const supabase = await createClient();
  const { error } = await supabase.from("pesteri_club").insert(parsed.data);

  if (error) {
    return { values: parsed.values, error: saveError(error) };
  }

  revalidateAll();
  redirect(`${PESTERI_CLUB_ADMIN_PATH}?adminToast=pestera-club-created`);
}

export async function updatePesteraClubEntry(
  id: number,
  _previous: PesteraClubFormState,
  formData: FormData,
): Promise<PesteraClubFormState> {
  await requireAdmin();
  const parsed = parseForm(formData);
  if (parsed.hasErrors || !parsed.data) {
    return { fieldErrors: parsed.fieldErrors, values: parsed.values };
  }

  const supabase = await createClient();
  const { error, data } = await supabase
    .from("pesteri_club")
    .update({ nume: parsed.data.nume, slug: parsed.data.slug })
    .eq("id", id)
    .is("sters_la", null)
    .select("id");

  if (error) {
    return { values: parsed.values, error: saveError(error) };
  }

  if (!data?.length) {
    return { values: parsed.values, error: "Intrarea nu a fost găsită." };
  }

  revalidateAll();
  redirect(`${PESTERI_CLUB_ADMIN_PATH}/${id}?adminToast=pestera-club-saved`);
}

export async function deletePesteraClubEntry(formData: FormData) {
  await requireCanDeleteClubEntries();

  const id = Number(formData.get("id"));
  if (!Number.isInteger(id) || id <= 0) {
    throw new Error("Id invalid.");
  }

  const supabase = await createClient();
  const { error, data } = await supabase
    .from("pesteri_club")
    .update({ sters_la: new Date().toISOString() })
    .eq("id", id)
    .is("sters_la", null)
    .select("id");

  if (error) {
    throw new Error(`Nu s-a putut șterge: ${error.message}`);
  }

  if (!data?.length) {
    throw new Error("Intrarea nu a fost găsită sau este deja în istoric.");
  }

  revalidateAll();
  redirect(`${PESTERI_CLUB_ADMIN_PATH}?adminToast=pestera-club-deleted`);
}

export async function restorePesteraClubEntry(formData: FormData) {
  await requireAdministrator();

  const id = Number(formData.get("id"));
  if (!Number.isInteger(id) || id <= 0) {
    throw new Error("Id invalid.");
  }

  const supabase = await createClient();
  const { data: existing } = await supabase
    .from("pesteri_club")
    .select("slug")
    .eq("id", id)
    .not("sters_la", "is", null)
    .maybeSingle();

  if (!existing) {
    throw new Error("Intrarea nu este în istoricul șterse.");
  }

  const { data: conflict } = await supabase
    .from("pesteri_club")
    .select("id")
    .eq("slug", existing.slug)
    .is("sters_la", null)
    .neq("id", id)
    .maybeSingle();

  if (conflict) {
    throw new Error("Există deja o intrare activă cu același slug. Redenumește-o înainte de restaurare.");
  }

  const { error, data } = await supabase
    .from("pesteri_club")
    .update({ sters_la: null })
    .eq("id", id)
    .select("id");

  if (error) {
    throw new Error(`Nu s-a putut restaura: ${error.message}`);
  }

  if (!data?.length) {
    throw new Error("Intrarea nu a fost găsită.");
  }

  revalidateAll();
  redirect(`${PESTERI_CLUB_ADMIN_PATH}?adminToast=pestera-club-restored`);
}

export async function purgePesteraClubEntry(formData: FormData) {
  await requireAdministrator();

  const id = Number(formData.get("id"));
  if (!Number.isInteger(id) || id <= 0) {
    throw new Error("Id invalid.");
  }

  const supabase = await createClient();
  const { error, data } = await supabase
    .from("pesteri_club")
    .delete()
    .eq("id", id)
    .not("sters_la", "is", null)
    .select("id");

  if (error) {
    throw new Error(`Nu s-a putut șterge definitiv: ${error.message}`);
  }

  if (!data?.length) {
    throw new Error("Intrarea nu este în istoric sau a fost deja eliminată.");
  }

  revalidateAll();
  redirect(`${PESTERI_CLUB_ADMIN_PATH}/sterse?adminToast=pestera-club-purged`);
}
