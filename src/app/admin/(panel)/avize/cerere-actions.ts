"use server";

import { requireAdministrator } from "@/lib/admin/auth";
import { sendAvizCerereEmail } from "@/lib/avize-cerere-email";
import { getAvizCavitateById } from "@/lib/avize-data";

export type AvizCerereFormState =
  | {
      success?: boolean;
      error?: string;
      fieldErrors?: Partial<Record<"autor" | "contactUrgent" | "mesaj", string>>;
    }
  | undefined;

export async function sendAvizCerereEmailAction(
  _previous: AvizCerereFormState,
  formData: FormData,
): Promise<AvizCerereFormState> {
  const session = await requireAdministrator();

  const id = Number(formData.get("avizId"));
  const autor = String(formData.get("autor") ?? "").trim();
  const contactUrgent = String(formData.get("contactUrgent") ?? "").trim();
  const mesaj = String(formData.get("mesaj") ?? "").trim();

  const fieldErrors: NonNullable<AvizCerereFormState>["fieldErrors"] = {};

  if (!Number.isInteger(id) || id <= 0) {
    return { error: "Intrarea avizului nu a fost găsită." };
  }
  if (!autor) {
    fieldErrors.autor = "Autorul cererii este obligatoriu.";
  }
  if (!contactUrgent) {
    fieldErrors.contactUrgent = "Alege persoana de contact pentru urgențe.";
  }
  if (!mesaj) {
    fieldErrors.mesaj = "Mesajul nu poate fi gol.";
  }

  if (Object.keys(fieldErrors).length > 0) {
    return { fieldErrors };
  }

  const entry = await getAvizCavitateById(id);
  if (!entry) {
    return { error: "Intrarea nu există sau nu ai acces." };
  }

  const result = await sendAvizCerereEmail({
    entry,
    autor,
    contactUrgent,
    mesaj,
    trimisDeEmail: session.email,
  });

  if (!result.ok) {
    return { error: `Emailul nu s-a putut trimite: ${result.detail}` };
  }

  return { success: true };
}