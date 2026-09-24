"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/admin/auth";
import { NOUTATI_ADMIN_PATH, NOUTATI_PUBLIC_PATH } from "@/lib/noutati";
import { createClient } from "@/lib/supabase/server";

export type NoutateFormState =
  | {
      error?: string;
      fieldErrors?: Partial<Record<"titlu" | "descriere", string>>;
      values?: { titlu: string; descriere: string };
    }
  | undefined;

function parseNoutateForm(formData: FormData) {
  const values = {
    titlu: String(formData.get("titlu") ?? "").trim(),
    descriere: String(formData.get("descriere") ?? "").replace(/\r\n/g, "\n"),
  };
  const fieldErrors: NonNullable<NoutateFormState>["fieldErrors"] = {};

  if (!values.titlu) {
    fieldErrors.titlu = "Titlul nu poate fi gol.";
  } else if (values.titlu.length > 200) {
    fieldErrors.titlu = "Titlul nu poate depăși 200 de caractere.";
  }

  if (!values.descriere.trim()) {
    fieldErrors.descriere = "Descrierea nu poate fi goală.";
  }

  return {
    values,
    fieldErrors,
    hasErrors: Object.keys(fieldErrors).length > 0,
    data: { titlu: values.titlu, descriere: values.descriere.trim() },
  };
}

function revalidateNoutati() {
  revalidatePath(NOUTATI_PUBLIC_PATH);
  revalidatePath(NOUTATI_ADMIN_PATH, "layout");
  revalidatePath("/admin");
}

export async function createNoutateEntry(
  _previous: NoutateFormState,
  formData: FormData,
): Promise<NoutateFormState> {
  await requireAdmin();

  const parsed = parseNoutateForm(formData);
  if (parsed.hasErrors) {
    return { fieldErrors: parsed.fieldErrors, values: parsed.values };
  }

  const supabase = await createClient();
  const { error } = await supabase.from("noutati").insert(parsed.data);

  if (error) {
    return {
      values: parsed.values,
      error: `Nu s-a putut salva: ${error.message}`,
    };
  }

  revalidateNoutati();
  redirect(NOUTATI_ADMIN_PATH);
}

export async function updateNoutateEntry(
  id: number,
  _previous: NoutateFormState,
  formData: FormData,
): Promise<NoutateFormState> {
  await requireAdmin();

  const parsed = parseNoutateForm(formData);
  if (parsed.hasErrors) {
    return { fieldErrors: parsed.fieldErrors, values: parsed.values };
  }

  const supabase = await createClient();
  const { error, data } = await supabase
    .from("noutati")
    .update(parsed.data)
    .eq("id", id)
    .select("id");

  if (error) {
    return {
      values: parsed.values,
      error: `Nu s-a putut salva: ${error.message}`,
    };
  }

  if (!data || data.length === 0) {
    return {
      values: parsed.values,
      error: "Noutatea nu a fost găsită sau nu ai drepturi să o modifici.",
    };
  }

  revalidateNoutati();
  redirect(NOUTATI_ADMIN_PATH);
}

export async function deleteNoutateEntry(formData: FormData) {
  await requireAdmin();

  const id = Number(formData.get("id"));
  if (!Number.isInteger(id) || id <= 0) {
    throw new Error("Id invalid.");
  }

  const supabase = await createClient();
  const { error } = await supabase.from("noutati").delete().eq("id", id);

  if (error) {
    throw new Error(`Nu s-a putut șterge: ${error.message}`);
  }

  revalidateNoutati();
  redirect(NOUTATI_ADMIN_PATH);
}
