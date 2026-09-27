import "server-only";

import { buildWhatsAppHref, DEFAULT_WHATSAPP_MESAJ } from "@/lib/whatsapp";
import { createClient } from "@/lib/supabase/server";
import type { Tables } from "@/lib/supabase/database.types";

export type ContactPersoana = Tables<"contact_persoane">;

export type ContactPublicInfo = {
  email: string;
  persoane: Pick<ContactPersoana, "id" | "nume" | "telefon" | "ordine">[];
  whatsapp_persoana_id: number | null;
  whatsapp_mesaj: string;
  whatsappHref: string;
};

const DEFAULT_EMAIL = "speocristal@gmail.com";

function resolveWhatsAppHref(
  persoane: ContactPublicInfo["persoane"],
  whatsappPersoanaId: number | null,
  mesaj: string,
): string {
  const byId = whatsappPersoanaId
    ? persoane.find((p) => p.id === whatsappPersoanaId)
    : undefined;
  const persoana = byId ?? persoane[0];
  const telefon = persoana?.telefon ?? "";
  return buildWhatsAppHref(telefon, mesaj);
}

export async function getContactPublicInfo(): Promise<ContactPublicInfo> {
  const supabase = await createClient();

  const [{ data: setari }, { data: persoane, error: persoaneError }] = await Promise.all([
    supabase
      .from("contact_setari")
      .select("email_public, whatsapp_persoana_id, whatsapp_mesaj")
      .eq("id", 1)
      .maybeSingle(),
    supabase
      .from("contact_persoane")
      .select("id, nume, telefon, ordine")
      .order("ordine", { ascending: true })
      .order("id", { ascending: true }),
  ]);

  if (persoaneError) {
    throw new Error(persoaneError.message);
  }

  const list = persoane ?? [];
  const whatsapp_mesaj =
    setari?.whatsapp_mesaj?.trim() || DEFAULT_WHATSAPP_MESAJ;
  const whatsapp_persoana_id = setari?.whatsapp_persoana_id ?? null;

  return {
    email: setari?.email_public?.trim() || DEFAULT_EMAIL,
    persoane: list,
    whatsapp_persoana_id,
    whatsapp_mesaj,
    whatsappHref: resolveWhatsAppHref(list, whatsapp_persoana_id, whatsapp_mesaj),
  };
}

/** Pentru admin — aceleași date; caller trebuie să fie autentificat ca admin. */
export async function getContactAdminSettings(): Promise<ContactPublicInfo> {
  return getContactPublicInfo();
}
