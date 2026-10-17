"use server";

import { revalidatePath } from "next/cache";
import { requireModeratorPanel } from "@/lib/admin/auth";
import {
  ISTORIE_ADMIN_DESCRIERE_PATH,
  ISTORIE_ADMIN_PATH,
  ISTORIE_INTRO_LIMITS,
  ISTORIE_PUBLIC_PATH,
} from "@/lib/istorie";
import { isEmptyNoutateHtml, sanitizeNoutateHtml } from "@/lib/noutati-html";
import { createClient } from "@/lib/supabase/server";

export type IstorieIntroFormState =
  | {
      error?: string;
      fieldErrors?: Partial<Record<"eticheta" | "titlu" | "continut", string>>;
      success?: boolean;
      values?: {
        eticheta: string;
        titlu: string;
        continut: string;
      };
    }
  | undefined;

function parseIntroForm(formData: FormData) {
  const values = {
    eticheta: String(formData.get("eticheta") ?? "").trim(),
    titlu: String(formData.get("titlu") ?? "").trim(),
    continut: sanitizeNoutateHtml(String(formData.get("continut") ?? "")),
  };

  const fieldErrors: NonNullable<IstorieIntroFormState>["fieldErrors"] = {};

  if (values.eticheta.length > ISTORIE_INTRO_LIMITS.eticheta) {
    fieldErrors.eticheta = `Eticheta poate avea cel mult ${ISTORIE_INTRO_LIMITS.eticheta} caractere.`;
  }
  if (values.titlu.length > ISTORIE_INTRO_LIMITS.titlu) {
    fieldErrors.titlu = `Titlul poate avea cel mult ${ISTORIE_INTRO_LIMITS.titlu} caractere.`;
  }
  if (
    isEmptyNoutateHtml(values.continut) &&
    !values.titlu &&
    !values.eticheta
  ) {
    fieldErrors.continut = "Completează cel puțin eticheta, titlul sau textul descrierii.";
  }

  return {
    values,
    fieldErrors,
    hasErrors: Object.keys(fieldErrors).length > 0,
  };
}

function revalidateIstorieIntro() {
  revalidatePath(ISTORIE_PUBLIC_PATH);
  revalidatePath(ISTORIE_ADMIN_PATH, "layout");
  revalidatePath(ISTORIE_ADMIN_DESCRIERE_PATH);
}

export async function saveIstorieIntroAction(
  _previous: IstorieIntroFormState,
  formData: FormData,
): Promise<IstorieIntroFormState> {
  await requireModeratorPanel();

  const parsed = parseIntroForm(formData);
  if (parsed.hasErrors) {
    return { fieldErrors: parsed.fieldErrors, values: parsed.values };
  }

  const supabase = await createClient();
  const { error } = await supabase
    .from("istorie_sectiune_intro")
    .update({
      eticheta: parsed.values.eticheta,
      titlu: parsed.values.titlu,
      continut: parsed.values.continut,
      updated_at: new Date().toISOString(),
    })
    .eq("id", 1);

  if (error) {
    return {
      error: error.message,
      values: parsed.values,
    };
  }

  revalidateIstorieIntro();
  return { success: true, values: parsed.values };
}
