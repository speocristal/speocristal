"use server";

import { revalidatePath } from "next/cache";
import { getAdminSession } from "@/lib/admin/auth";
import { requireApprovedMember } from "@/lib/member/auth";
import { raportUserIsIntocmit } from "@/lib/rapoarte-tura-intocmit";
import { getRaportTuraEntryById } from "@/lib/rapoarte-tura-data";
import { isEmptyNoutateHtml, sanitizeNoutateHtml } from "@/lib/noutati-html";
import { RAPOARTE_TURA_LIMITS } from "@/lib/rapoarte-tura";
import { isAllowedPublicImageUrl } from "@/lib/storage-images";
import { createClient } from "@/lib/supabase/server";

export type RaportCompletareState = { error?: string; success?: string } | undefined;

async function assertCanContributeToRaport() {
  const admin = await getAdminSession();
  if (admin?.isAdmin) {
    return;
  }
  await requireApprovedMember();
}

export async function saveRaportTuraCompletare(
  raportId: number,
  detailPath: string,
  _prev: RaportCompletareState,
  formData: FormData,
): Promise<RaportCompletareState> {
  await assertCanContributeToRaport();

  const session = await getAdminSession();
  if (!session) {
    return { error: "Nu ești autentificat." };
  }

  const entry = await getRaportTuraEntryById(raportId);
  if (!entry) {
    return { error: "Raportul nu a fost găsit." };
  }
  if (await raportUserIsIntocmit(entry.intocmit, session.email, session.userId)) {
    return { error: "Ești întocmitul raportului — folosește Editează pentru modificări." };
  }

  const completare = sanitizeNoutateHtml(String(formData.get("completare") ?? ""));
  const galerie = [...new Set(formData.getAll("galerie").map(String).filter(Boolean))];

  if (galerie.length > RAPOARTE_TURA_LIMITS.completareGalerie) {
    return {
      error: `Galeria completării poate avea cel mult ${RAPOARTE_TURA_LIMITS.completareGalerie} imagini.`,
    };
  }

  if (!galerie.every(isAllowedPublicImageUrl)) {
    return { error: "Galeria conține o adresă de imagine nepermisă." };
  }

  if (isEmptyNoutateHtml(completare) && galerie.length === 0) {
    return { error: "Adaugă text sau cel puțin o imagine în completare." };
  }

  const supabase = await createClient();
  const { error } = await supabase.rpc("raport_tura_salveaza_completare", {
    p_raport_id: raportId,
    p_completare: completare,
    p_galerie: galerie,
  });

  if (error) {
    const msg = error.message ?? "";
    if (msg.includes("Întocmitul poate edita")) {
      return { error: "Ești întocmitul raportului — folosește Editează pentru modificări." };
    }
    if (msg.includes("Galeria completării poate avea") || msg.includes("Galeria poate avea")) {
      return { error: msg.replace(/^Galeria poate avea/, "Galeria completării poate avea") };
    }
    if (msg.includes("Adaugă text")) {
      return { error: "Adaugă text sau cel puțin o imagine în completare." };
    }
    if (msg.includes("Acces interzis")) {
      return { error: "Nu ai drepturi să completezi acest raport." };
    }
    return { error: msg || "Nu s-a putut salva completarea." };
  }

  revalidatePath(detailPath);
  revalidatePath("/admin/rapoarte");
  return { success: "Completare salvată." };
}

export async function deleteRaportTuraCompletare(raportId: number, detailPath: string) {
  await assertCanContributeToRaport();

  const session = await getAdminSession();
  if (!session) {
    throw new Error("Nu ești autentificat.");
  }

  if (!Number.isInteger(raportId) || raportId <= 0) {
    throw new Error("Raport invalid.");
  }

  const supabase = await createClient();
  const { error } = await supabase.rpc("raport_tura_sterge_completare", {
    p_raport_id: raportId,
  });

  if (error) {
    const msg = error.message ?? "";
    if (msg.includes("Completarea nu există")) {
      throw new Error("Completarea nu există sau nu ți se aparține.");
    }
    if (msg.includes("Acces interzis")) {
      throw new Error("Nu ai drepturi să modifici această completare.");
    }
    throw new Error(msg || "Nu s-a putut șterge completarea.");
  }

  revalidatePath(detailPath);
  revalidatePath("/admin/rapoarte");
}
