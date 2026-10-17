"use server";

import { revalidatePath } from "next/cache";
import { requireModeratorPanel } from "@/lib/admin/auth";
import { createClient } from "@/lib/supabase/server";
import { normalizeWhatsAppMessage } from "@/lib/whatsapp";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MAX_PERSOANE = 8;
const MAX_WHATSAPP_MESAJ = 500;

export type ContactSettingsFormState =
  | {
      error?: string;
      fieldErrors?: Partial<Record<"email_public" | "whatsapp_mesaj" | "whatsapp", string>> & {
        persoane?: string;
      };
      success?: boolean;
    }
  | undefined;

type PersoanaRow = { nume: string; telefon: string; ordine: number };

function parsePersoane(formData: FormData, skipIndex?: number) {
  const numeList = formData.getAll("persoana_nume").map((v) => String(v).trim());
  const telefonList = formData.getAll("persoana_telefon").map((v) => String(v).trim());
  const count = Math.max(numeList.length, telefonList.length);

  const rows: PersoanaRow[] = [];
  for (let i = 0; i < count; i++) {
    if (skipIndex !== undefined && i === skipIndex) {
      continue;
    }
    const nume = numeList[i] ?? "";
    const telefon = telefonList[i] ?? "";
    if (!nume && !telefon) {
      continue;
    }
    rows.push({ nume, telefon, ordine: rows.length + 1 });
  }
  return rows;
}

function readContactFields(formData: FormData, removeIndex?: number) {
  const email_public = String(formData.get("email_public") ?? "").trim().toLowerCase();
  const whatsapp_mesaj = normalizeWhatsAppMessage(String(formData.get("whatsapp_mesaj") ?? ""));
  let whatsapp_persoana_index = Number(String(formData.get("whatsapp_persoana_index") ?? "0"));
  const persoane = parsePersoane(formData, removeIndex);

  if (removeIndex !== undefined && Number.isInteger(removeIndex)) {
    if (removeIndex < whatsapp_persoana_index) {
      whatsapp_persoana_index -= 1;
    } else if (removeIndex === whatsapp_persoana_index) {
      whatsapp_persoana_index = 0;
    }
  }

  return { email_public, whatsapp_mesaj, whatsapp_persoana_index, persoane };
}

function validateContactFields(input: ReturnType<typeof readContactFields>) {
  const fieldErrors: NonNullable<ContactSettingsFormState>["fieldErrors"] = {};
  const { email_public, whatsapp_mesaj, whatsapp_persoana_index, persoane } = input;

  if (!email_public || !EMAIL_RE.test(email_public)) {
    fieldErrors.email_public = "Introdu o adresă de email validă.";
  }

  if (whatsapp_mesaj.length < 3) {
    fieldErrors.whatsapp_mesaj = "Mesajul WhatsApp trebuie să aibă cel puțin 3 caractere.";
  } else if (whatsapp_mesaj.length > MAX_WHATSAPP_MESAJ) {
    fieldErrors.whatsapp_mesaj = `Mesajul WhatsApp poate avea cel mult ${MAX_WHATSAPP_MESAJ} caractere.`;
  }

  if (persoane.length === 0) {
    fieldErrors.persoane = "Adaugă cel puțin o persoană de contact.";
  } else if (persoane.length > MAX_PERSOANE) {
    fieldErrors.persoane = `Poți avea cel mult ${MAX_PERSOANE} persoane.`;
  }

  if (
    !Number.isInteger(whatsapp_persoana_index) ||
    whatsapp_persoana_index < 0 ||
    whatsapp_persoana_index >= persoane.length
  ) {
    fieldErrors.whatsapp = "Alege persoana pentru WhatsApp din listă.";
  }

  for (const row of persoane) {
    if (row.nume.length < 2) {
      fieldErrors.persoane = "Fiecare nume trebuie să aibă cel puțin 2 caractere.";
      break;
    }
    const digits = row.telefon.replace(/\D/g, "");
    if (digits.length < 9) {
      fieldErrors.persoane = "Fiecare număr trebuie să aibă cel puțin 9 cifre.";
      break;
    }
  }

  return fieldErrors;
}

async function persistContactSettings(
  input: ReturnType<typeof readContactFields>,
): Promise<ContactSettingsFormState> {
  const { email_public, whatsapp_mesaj, whatsapp_persoana_index, persoane } = input;
  const supabase = await createClient();

  const { error: deleteError } = await supabase.from("contact_persoane").delete().neq("id", 0);

  if (deleteError) {
    return { error: "Nu s-au putut actualiza persoanele. Încearcă din nou." };
  }

  const { error: insertError } = await supabase.from("contact_persoane").insert(
    persoane.map((p) => ({
      nume: p.nume,
      telefon: p.telefon.replace(/\s/g, ""),
      ordine: p.ordine,
    })),
  );

  if (insertError) {
    return { error: "Nu s-au putut salva persoanele. Încearcă din nou." };
  }

  const { data: savedPersoane, error: fetchError } = await supabase
    .from("contact_persoane")
    .select("id")
    .order("ordine", { ascending: true })
    .order("id", { ascending: true });

  if (fetchError || !savedPersoane?.length) {
    return { error: "Nu s-au putut citi persoanele salvate." };
  }

  const whatsapp_persoana_id =
    savedPersoane[whatsapp_persoana_index]?.id ?? savedPersoane[0].id;

  const { error: settingsError } = await supabase
    .from("contact_setari")
    .update({
      email_public,
      whatsapp_mesaj,
      whatsapp_persoana_id,
      updated_at: new Date().toISOString(),
    })
    .eq("id", 1);

  if (settingsError) {
    return { error: "Nu s-au putut salva setările. Încearcă din nou." };
  }

  revalidatePath("/contact");
  revalidatePath("/admin/contact");
  revalidatePath("/", "layout");

  return { success: true };
}

export async function saveContactSettings(
  _prev: ContactSettingsFormState,
  formData: FormData,
): Promise<ContactSettingsFormState> {
  await requireModeratorPanel();

  const input = readContactFields(formData);
  const fieldErrors = validateContactFields(input);

  if (Object.keys(fieldErrors).length > 0) {
    return { fieldErrors };
  }

  return persistContactSettings(input);
}

/** Șterge o persoană și salvează imediat restul setărilor din formular. */
export async function deleteContactPersonAction(formData: FormData): Promise<ContactSettingsFormState> {
  await requireModeratorPanel();

  const removeIndex = Number(formData.get("remove_index"));
  const rowCount = Math.max(
    formData.getAll("persoana_nume").length,
    formData.getAll("persoana_telefon").length,
  );

  if (!Number.isInteger(removeIndex) || removeIndex < 0 || removeIndex >= rowCount) {
    return { error: "Nu s-a putut identifica persoana de șters." };
  }

  const input = readContactFields(formData, removeIndex);
  const fieldErrors = validateContactFields(input);

  if (Object.keys(fieldErrors).length > 0) {
    return { fieldErrors };
  }

  return persistContactSettings(input);
}
