"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import {
  getAdminSession,
  requireAdministrator,
  requireCanDeleteClubEntries,
} from "@/lib/admin/auth";
import {
  canManageArticolMembruOnPanel,
  isArticolMembruAuthor,
} from "@/lib/articol-membru-permissions";
import { getMemberByEmail } from "@/lib/member/auth";
import { MEMBER_ARTICOLE_PATH } from "@/lib/member/paths";
import { isEmptyNoutateHtml, sanitizeNoutateHtml } from "@/lib/noutati-html";
import {
  ARTICOLE_MEMBRU_ADMIN_PATH,
  ARTICOLE_MEMBRU_LIMITS,
} from "@/lib/articol-membru";
import { isAllowedPublicImageUrl } from "@/lib/storage-images";
import {
  filterValidActivePesteraClubIds,
  setArticolPesteriClub,
} from "@/lib/articol-membru-pesteri-club-data";
import { createClient } from "@/lib/supabase/server";
import {
  galerieVideoToDb,
  parseGalerieVideoForm,
  validateGalerieVideoItems,
} from "@/lib/galerie-video";
import type { GalerieVideoItem } from "@/lib/galerie-video";
import type { TablesInsert } from "@/lib/supabase/database.types";

type FieldName =
  | "titlu"
  | "intocmit"
  | "dataArticol"
  | "continut"
  | "galerie"
  | "videouriYoutube"
  | "pesteriClubIds"
  | "referinteText";

export type ArticolMembruFormValues = {
  titlu: string;
  intocmit: string;
  dataArticol: string;
  continut: string;
  galerie: string[];
  videouriYoutube: GalerieVideoItem[];
  pesteriClubIds: number[];
  referinteText: string;
};

export type ArticolMembruFormState =
  | {
      error?: string;
      fieldErrors?: Partial<Record<FieldName, string>>;
      values?: ArticolMembruFormValues;
    }
  | undefined;

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

function isImageUrl(value: string) {
  return isAllowedPublicImageUrl(value);
}

function parseIsoDate(value: string) {
  if (!DATE_RE.test(value)) {
    return null;
  }
  const time = new Date(`${value}T00:00:00Z`).getTime();
  return Number.isNaN(time) ? null : value;
}

function parseArticolForm(formData: FormData) {
  const values: ArticolMembruFormValues = {
    titlu: String(formData.get("titlu") ?? "").trim(),
    intocmit: String(formData.get("intocmit") ?? "").trim(),
    dataArticol: String(formData.get("dataArticol") ?? "").trim(),
    continut: sanitizeNoutateHtml(String(formData.get("continut") ?? "")),
    galerie: formData
      .getAll("galerie")
      .map((item) => String(item).trim())
      .filter(Boolean),
    videouriYoutube: parseGalerieVideoForm(formData),
    pesteriClubIds: formData
      .getAll("pesteriClubIds")
      .map((item) => Number(item))
      .filter((id) => Number.isInteger(id) && id > 0),
    referinteText: String(formData.get("referinteText") ?? "").trim(),
  };

  const fieldErrors: NonNullable<ArticolMembruFormState>["fieldErrors"] = {};
  const dataArticol = parseIsoDate(values.dataArticol);

  if (!values.titlu) {
    fieldErrors.titlu = "Titlul este obligatoriu.";
  } else if (values.titlu.length > ARTICOLE_MEMBRU_LIMITS.titlu) {
    fieldErrors.titlu = `Max. ${ARTICOLE_MEMBRU_LIMITS.titlu} caractere.`;
  }

  if (!values.intocmit) {
    fieldErrors.intocmit = "Întocmit este obligatoriu.";
  } else if (values.intocmit.length > ARTICOLE_MEMBRU_LIMITS.intocmit) {
    fieldErrors.intocmit = `Max. ${ARTICOLE_MEMBRU_LIMITS.intocmit} caractere.`;
  }

  if (!dataArticol) {
    fieldErrors.dataArticol = "Alege o dată validă.";
  }

  if (isEmptyNoutateHtml(values.continut)) {
    fieldErrors.continut = "Adaugă textul articolului.";
  }

  const galerie = [...new Set(values.galerie)];
  if (galerie.length > ARTICOLE_MEMBRU_LIMITS.galerie) {
    fieldErrors.galerie = `Galeria poate avea cel mult ${ARTICOLE_MEMBRU_LIMITS.galerie} imagini.`;
  } else if (!galerie.every(isImageUrl)) {
    fieldErrors.galerie = "Galeria conține o adresă de imagine nepermisă.";
  }

  const videouriYoutube = values.videouriYoutube;
  const videouriError = validateGalerieVideoItems(
    videouriYoutube,
    ARTICOLE_MEMBRU_LIMITS.videouriYoutube,
  );
  if (videouriError) {
    fieldErrors.videouriYoutube = videouriError;
  }

  const pesteriClubIds = [...new Set(values.pesteriClubIds)];
  if (pesteriClubIds.length > ARTICOLE_MEMBRU_LIMITS.pesteriClub) {
    fieldErrors.pesteriClubIds = `Poți selecta cel mult ${ARTICOLE_MEMBRU_LIMITS.pesteriClub} peșteri.`;
  }

  if (values.referinteText.length > ARTICOLE_MEMBRU_LIMITS.referinteText) {
    fieldErrors.referinteText = `Max. ${ARTICOLE_MEMBRU_LIMITS.referinteText} caractere.`;
  }

  const data: Omit<TablesInsert<"articole_membru">, "creat_de"> | null =
    dataArticol && !Object.keys(fieldErrors).length
      ? {
          titlu: values.titlu,
          intocmit: values.intocmit,
          data_articol: dataArticol,
          continut: values.continut,
          galerie,
          referinte_text: values.referinteText,
          videouri_youtube: galerieVideoToDb(videouriYoutube),
        }
      : null;

  return {
    values: { ...values, galerie, pesteriClubIds, videouriYoutube },
    fieldErrors,
    hasErrors: Object.keys(fieldErrors).length > 0,
    data,
    pesteriClubIds,
  };
}

async function requireArticolAuthor() {
  const session = await getAdminSession();
  if (!session) {
    redirect("/admin/login");
  }
  if (session.isAdmin) {
    return session;
  }
  const member = await getMemberByEmail(session.email);
  if (member?.status === "approved") {
    return session;
  }
  redirect("/admin/fara-acces");
}

async function resolvePesteraClubIds(ids: number[]) {
  const valid = await filterValidActivePesteraClubIds(ids);
  if (valid.length !== ids.length) {
    return { error: "Una sau mai multe peșteri selectate nu mai sunt în registru." as const };
  }
  return { ids: valid };
}

function revalidateArticole() {
  revalidatePath(ARTICOLE_MEMBRU_ADMIN_PATH, "layout");
  revalidatePath(`${ARTICOLE_MEMBRU_ADMIN_PATH}/sterse`, "page");
  revalidatePath(MEMBER_ARTICOLE_PATH, "layout");
  revalidatePath("/admin");
}

function articolListPathForSession(session: Awaited<ReturnType<typeof getAdminSession>>) {
  if (!session) {
    return ARTICOLE_MEMBRU_ADMIN_PATH;
  }
  return session.isAdmin ? ARTICOLE_MEMBRU_ADMIN_PATH : MEMBER_ARTICOLE_PATH;
}

async function assertCanManageArticol(creat_de: string) {
  const session = await getAdminSession();
  if (!session) {
    redirect("/admin/login");
  }
  if (canManageArticolMembruOnPanel(session, creat_de)) {
    return session;
  }
  const member = await getMemberByEmail(session.email);
  if (member?.status === "approved" && isArticolMembruAuthor(session.userId, creat_de)) {
    return session;
  }
  throw new Error("Nu ai drepturi asupra acestui articol.");
}

export async function createArticolMembru(
  _previous: ArticolMembruFormState,
  formData: FormData,
): Promise<ArticolMembruFormState> {
  const session = await requireArticolAuthor();
  const parsed = parseArticolForm(formData);
  if (parsed.hasErrors || !parsed.data) {
    return { fieldErrors: parsed.fieldErrors, values: parsed.values };
  }

  const supabase = await createClient();
  const { data: inserted, error } = await supabase
    .from("articole_membru")
    .insert({ ...parsed.data, creat_de: session.userId })
    .select("id")
    .single();

  if (error || !inserted) {
    return { error: `Nu s-a putut salva: ${error?.message ?? "eroare necunoscută"}`, values: parsed.values };
  }

  const pestera = await resolvePesteraClubIds(parsed.pesteriClubIds);
  if ("error" in pestera) {
    await supabase.from("articole_membru").delete().eq("id", inserted.id);
    return { error: pestera.error, values: parsed.values };
  }

  try {
    await setArticolPesteriClub(inserted.id, pestera.ids);
  } catch (linkError) {
    await supabase.from("articole_membru").delete().eq("id", inserted.id);
    return {
      error: linkError instanceof Error ? linkError.message : "Nu s-au putut salva referințele.",
      values: parsed.values,
    };
  }

  revalidateArticole();
  const base = session.isAdmin ? ARTICOLE_MEMBRU_ADMIN_PATH : MEMBER_ARTICOLE_PATH;
  redirect(`${base}/${inserted.id}?adminToast=articol-membru-created`);
}

export async function updateArticolMembru(
  id: number,
  _previous: ArticolMembruFormState,
  formData: FormData,
): Promise<ArticolMembruFormState> {
  const session = await requireArticolAuthor();
  if (!Number.isInteger(id) || id <= 0) {
    return { error: "Articol invalid." };
  }

  const supabase = await createClient();
  const { data: existing } = await supabase
    .from("articole_membru")
    .select("creat_de")
    .eq("id", id)
    .is("sters_la", null)
    .maybeSingle();

  if (!existing) {
    return { error: "Articolul nu există." };
  }

  if (!canManageArticolMembruOnPanel(session, existing.creat_de)) {
    return { error: "Nu poți edita acest articol." };
  }

  const parsed = parseArticolForm(formData);
  if (parsed.hasErrors || !parsed.data) {
    return { fieldErrors: parsed.fieldErrors, values: parsed.values };
  }

  const { error } = await supabase.from("articole_membru").update(parsed.data).eq("id", id);

  if (error) {
    return { error: `Nu s-a putut salva: ${error.message}`, values: parsed.values };
  }

  const pestera = await resolvePesteraClubIds(parsed.pesteriClubIds);
  if ("error" in pestera) {
    return { error: pestera.error, values: parsed.values };
  }

  try {
    await setArticolPesteriClub(id, pestera.ids);
  } catch (linkError) {
    return {
      error: linkError instanceof Error ? linkError.message : "Nu s-au putut salva referințele.",
      values: parsed.values,
    };
  }

  revalidateArticole();
  const base = articolListPathForSession(session);
  redirect(`${base}/${id}?adminToast=articol-membru-saved`);
}

export async function deleteArticolMembruEntry(formData: FormData) {
  const id = Number(formData.get("id"));
  if (!Number.isInteger(id) || id <= 0) {
    throw new Error("Id invalid.");
  }

  const supabase = await createClient();
  const { data: existing } = await supabase
    .from("articole_membru")
    .select("creat_de")
    .eq("id", id)
    .is("sters_la", null)
    .maybeSingle();

  if (!existing) {
    throw new Error("Articolul nu a fost găsit sau este deja în istoricul șterse.");
  }

  const session = await assertCanManageArticol(existing.creat_de);

  const { error, data } = await supabase
    .from("articole_membru")
    .update({ sters_la: new Date().toISOString() })
    .eq("id", id)
    .is("sters_la", null)
    .select("id");

  if (error) {
    throw new Error(`Nu s-a putut șterge: ${error.message}`);
  }

  if (!data || data.length === 0) {
    throw new Error("Articolul nu a fost găsit sau este deja în istoricul șterse.");
  }

  revalidateArticole();
  redirect(`${articolListPathForSession(session)}?adminToast=articol-membru-deleted`);
}

export async function restoreArticolMembruEntry(formData: FormData) {
  await requireCanDeleteClubEntries();

  const id = Number(formData.get("id"));
  if (!Number.isInteger(id) || id <= 0) {
    throw new Error("Id invalid.");
  }

  const supabase = await createClient();
  const { data: existing } = await supabase
    .from("articole_membru")
    .select("id")
    .eq("id", id)
    .not("sters_la", "is", null)
    .maybeSingle();

  if (!existing) {
    throw new Error("Articolul nu este în istoricul șterse.");
  }

  const { error, data } = await supabase
    .from("articole_membru")
    .update({ sters_la: null })
    .eq("id", id)
    .select("id");

  if (error) {
    throw new Error(`Nu s-a putut restaura: ${error.message}`);
  }

  if (!data || data.length === 0) {
    throw new Error("Articolul nu a fost găsit.");
  }

  revalidateArticole();
  redirect(`${ARTICOLE_MEMBRU_ADMIN_PATH}?adminToast=articol-membru-restored`);
}

export async function purgeArticolMembruEntry(formData: FormData) {
  await requireAdministrator();

  const id = Number(formData.get("id"));
  if (!Number.isInteger(id) || id <= 0) {
    throw new Error("Id invalid.");
  }

  const supabase = await createClient();
  const { error, data } = await supabase
    .from("articole_membru")
    .delete()
    .eq("id", id)
    .not("sters_la", "is", null)
    .select("id");

  if (error) {
    throw new Error(`Nu s-a putut șterge definitiv: ${error.message}`);
  }

  if (!data || data.length === 0) {
    throw new Error("Articolul nu este în istoric sau a fost deja eliminat.");
  }

  revalidateArticole();
  redirect(`${ARTICOLE_MEMBRU_ADMIN_PATH}/sterse?adminToast=articol-membru-purged`);
}