"use server";

import { revalidatePath } from "next/cache";
import { requireAdministrator } from "@/lib/admin/auth";
import type { AvizCerereContactInfo } from "@/lib/avize-cerere";
import {
  AVIZE_CERERE_TO_EMAIL,
  sendAvizCerereEmail,
} from "@/lib/avize-cerere-email";
import { AVIZE_ADMIN_PATH } from "@/lib/avize";
import { getAvizeCavitatiByIds } from "@/lib/avize-data";
import { createClient } from "@/lib/supabase/server";
import type { Json } from "@/lib/supabase/database.types";

export type AvizCerereFormState =
  | {
      success?: boolean;
      warning?: string;
      error?: string;
      fieldErrors?: Partial<Record<"autor" | "contactUrgent" | "mesaj", string>>;
    }
  | undefined;

export async function sendAvizCerereEmailAction(
  _previous: AvizCerereFormState,
  formData: FormData,
): Promise<AvizCerereFormState> {
  const session = await requireAdministrator();

  const autor = String(formData.get("autor") ?? "").trim();
  const contactUrgent = String(formData.get("contactUrgent") ?? "").trim();
  const mesaj = String(formData.get("mesaj") ?? "").trim();
  const requestToken = String(formData.get("requestToken") ?? "").trim();

  let avizIds: number[] = [];
  let contacte: AvizCerereContactInfo[] = [];
  try {
    const parsedIds = JSON.parse(String(formData.get("avizIds") ?? "[]")) as unknown;
    if (Array.isArray(parsedIds)) {
      avizIds = [
        ...new Set(
          parsedIds
            .map(Number)
            .filter((id) => Number.isInteger(id) && id > 0),
        ),
      ];
    }
    const parsedContacte = JSON.parse(String(formData.get("contacteJson") ?? "[]")) as unknown;
    if (Array.isArray(parsedContacte)) {
      contacte = parsedContacte
        .filter(
          (item): item is AvizCerereContactInfo =>
            typeof item === "object" &&
            item !== null &&
            typeof (item as AvizCerereContactInfo).numeComplet === "string" &&
            typeof (item as AvizCerereContactInfo).email === "string" &&
            (typeof (item as AvizCerereContactInfo).telefon === "string" ||
              (item as AvizCerereContactInfo).telefon === null),
        )
        .map((item) => ({
          numeComplet: item.numeComplet.trim(),
          telefon: item.telefon?.trim() || null,
          email: item.email.trim().toLowerCase(),
        }))
        .filter((item) => item.numeComplet && item.email);
    }
  } catch {
    return { error: "Datele formularului nu sunt valide. Reîncarcă pagina și încearcă din nou." };
  }

  const fieldErrors: NonNullable<AvizCerereFormState>["fieldErrors"] = {};

  if (avizIds.length === 0 || avizIds.length > 100) {
    return { error: "Selectează cel puțin o cavitate validă." };
  }
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(requestToken)) {
    return { error: "Identificatorul cererii nu este valid. Redeschide formularul." };
  }
  if (!autor || autor.length > 120) {
    fieldErrors.autor = "Autorul cererii este obligatoriu.";
  }
  if (!contactUrgent || contacte.length === 0) {
    fieldErrors.contactUrgent = "Alege persoana de contact pentru urgențe.";
  }
  if (!mesaj || mesaj.length > 8000) {
    fieldErrors.mesaj = "Mesajul nu poate fi gol.";
  }

  if (Object.keys(fieldErrors).length > 0) {
    return { fieldErrors };
  }

  const entries = await getAvizeCavitatiByIds(avizIds);
  if (entries.length !== avizIds.length) {
    return { error: "Una dintre cavitățile selectate nu mai există." };
  }
  if (new Set(entries.map((entry) => entry.an)).size !== 1) {
    return { error: "Cavitățile selectate trebuie să fie din același an." };
  }
  const unavailable = entries.find((entry) => entry.intrari_ramase <= 0);
  if (unavailable) {
    return {
      error: `${unavailable.denumire_cavitate} nu mai are intrări disponibile.`,
    };
  }

  const result = await sendAvizCerereEmail({
    entry: entries[0],
    autor,
    contactUrgent,
    mesaj,
    trimisDeEmail: session.email,
    requestToken,
  });

  if (!result.ok) {
    return { error: `Emailul nu s-a putut trimite: ${result.detail}` };
  }

  const supabase = await createClient();
  const { error: historyError } = await supabase.rpc("aviz_cerere_inregistreaza", {
    p_request_token: requestToken,
    p_aviz_ids: avizIds,
    p_autor: autor,
    p_contacte: contacte as unknown as Json,
    p_mesaj: mesaj,
    p_trimisa_de_email: session.email,
    p_destinatar: AVIZE_CERERE_TO_EMAIL,
    p_resend_id: result.id,
  });

  if (historyError) {
    return {
      success: true,
      warning: `Emailul a fost trimis, dar istoricul și soldul nu s-au actualizat: ${historyError.message}`,
    };
  }

  revalidatePath(AVIZE_ADMIN_PATH, "layout");
  revalidatePath(AVIZE_ADMIN_PATH);
  for (const id of avizIds) {
    revalidatePath(`${AVIZE_ADMIN_PATH}/${id}`);
  }

  return { success: true };
}