"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireModeratorPanel } from "@/lib/admin/auth";
import {
  PESTERA_SLUG_RE,
  PESTERI_ADMIN_PATH,
  PESTERI_LIMITS,
  PESTERI_PUBLIC_PATH,
  slugifyTitlu,
} from "@/lib/pesteri";
import { NOUTATI_PUBLIC_PATH } from "@/lib/noutati";
import { isEmptyNoutateHtml, sanitizeNoutateHtml } from "@/lib/noutati-html";
import { isAllowedPublicImageUrl } from "@/lib/storage-images";
import { getNextPesteraOrdine } from "@/lib/pesteri-data";
import { createClient } from "@/lib/supabase/server";
import { PESTERI_METRI_MAX } from "@/lib/pesteri-specs";
import {
  galerieVideoToDb,
  parseGalerieVideoForm,
  validateGalerieVideoItems,
  type GalerieVideoItem,
} from "@/lib/galerie-video";
import type { TablesInsert } from "@/lib/supabase/database.types";

type FieldName =
  | "titlu"
  | "slug"
  | "rezumat"
  | "locatie"
  | "descriere"
  | "imagineCoperta"
  | "galerie"
  | "videouriYoutube"
  | "dezvoltareM"
  | "denivelareTotalM"
  | "denivelarePozitivaM"
  | "denivelareNegativaM"
  | "extensieM"
  | "altitudineAbsolutaM"
  | "altitudineRelativaM"
  | "publicat";

export type PesteraFormValues = {
  titlu: string;
  slug: string;
  rezumat: string;
  locatie: string;
  descriere: string;
  imagineCoperta: string;
  galerie: string[];
  videouriYoutube: GalerieVideoItem[];
  dezvoltareM: number | null;
  denivelareTotalM: number | null;
  denivelarePozitivaM: number | null;
  denivelareNegativaM: number | null;
  extensieM: number | null;
  altitudineAbsolutaM: number | null;
  altitudineRelativaM: number | null;
  publicat: boolean;
};

export type PesteraFormState =
  | {
      error?: string;
      fieldErrors?: Partial<Record<FieldName, string>>;
      values?: PesteraFormValues;
    }
  | undefined;

function isImageUrl(value: string) {
  return isAllowedPublicImageUrl(value);
}

function parseMetriField(
  raw: FormDataEntryValue | null,
  field: FieldName,
  fieldErrors: Record<string, string>,
): number | null {
  const text = String(raw ?? "").trim();
  if (!text) {
    return null;
  }
  if (!/^\d+$/.test(text)) {
    fieldErrors[field] = "Introdu un număr întreg (metri).";
    return null;
  }
  const value = Number(text);
  if (!Number.isInteger(value) || value < 0 || value > PESTERI_METRI_MAX) {
    fieldErrors[field] = `Valoarea trebuie să fie între 0 și ${PESTERI_METRI_MAX}.`;
    return null;
  }
  return value;
}

function parsePesteraForm(formData: FormData) {
  const fieldErrors: Record<string, string> = {};

  const values: PesteraFormValues = {
    titlu: String(formData.get("titlu") ?? "").trim(),
    slug: String(formData.get("slug") ?? "").trim().toLowerCase(),
    rezumat: String(formData.get("rezumat") ?? "").replace(/\r\n/g, "\n").trim(),
    locatie: String(formData.get("locatie") ?? "").trim(),
    descriere: sanitizeNoutateHtml(String(formData.get("descriere") ?? "")),
    imagineCoperta: String(formData.get("imagineCoperta") ?? "").trim(),
    galerie: formData.getAll("galerie").map(String).filter(Boolean),
    videouriYoutube: parseGalerieVideoForm(formData),
    dezvoltareM: parseMetriField(formData.get("dezvoltareM"), "dezvoltareM", fieldErrors),
    denivelareTotalM: parseMetriField(
      formData.get("denivelareTotalM"),
      "denivelareTotalM",
      fieldErrors,
    ),
    denivelarePozitivaM: parseMetriField(
      formData.get("denivelarePozitivaM"),
      "denivelarePozitivaM",
      fieldErrors,
    ),
    denivelareNegativaM: parseMetriField(
      formData.get("denivelareNegativaM"),
      "denivelareNegativaM",
      fieldErrors,
    ),
    extensieM: parseMetriField(formData.get("extensieM"), "extensieM", fieldErrors),
    altitudineAbsolutaM: parseMetriField(
      formData.get("altitudineAbsolutaM"),
      "altitudineAbsolutaM",
      fieldErrors,
    ),
    altitudineRelativaM: parseMetriField(
      formData.get("altitudineRelativaM"),
      "altitudineRelativaM",
      fieldErrors,
    ),
    publicat: formData.get("publicat") === "1",
  };

  if (!values.titlu) {
    fieldErrors.titlu = "Titlul nu poate fi gol.";
  } else if (values.titlu.length > PESTERI_LIMITS.titlu) {
    fieldErrors.titlu = `Titlul nu poate depăși ${PESTERI_LIMITS.titlu} de caractere.`;
  }

  if (!values.slug) {
    values.slug = slugifyTitlu(values.titlu);
  }
  if (!values.slug) {
    fieldErrors.slug = "Slug-ul nu poate fi gol.";
  } else if (
    !PESTERA_SLUG_RE.test(values.slug) ||
    values.slug.length > PESTERI_LIMITS.slug
  ) {
    fieldErrors.slug =
      "Slug-ul poate conține doar litere mici, cifre și cratime (max. 80 caractere).";
  }

  if (values.rezumat.length > PESTERI_LIMITS.rezumat) {
    fieldErrors.rezumat = `Rezumatul nu poate depăși ${PESTERI_LIMITS.rezumat} de caractere.`;
  }

  if (values.locatie.length > PESTERI_LIMITS.locatie) {
    fieldErrors.locatie = `Locația nu poate depăși ${PESTERI_LIMITS.locatie} de caractere.`;
  }

  const descriereGoala = isEmptyNoutateHtml(values.descriere);
  const areContinutAlternativ =
    Boolean(values.imagineCoperta) ||
    values.galerie.length > 0 ||
    Boolean(values.rezumat.trim());

  if (descriereGoala && !areContinutAlternativ) {
    fieldErrors.descriere =
      "Adaugă text în descriere, un rezumat sau cel puțin o imagine (copertă sau galerie).";
  } else if (descriereGoala) {
    values.descriere = "";
  }

  if (values.imagineCoperta && !isImageUrl(values.imagineCoperta)) {
    fieldErrors.imagineCoperta =
      "Imaginea de copertă trebuie să fie HTTPS (încarcă din admin sau folosește un link valid).";
  }

  const galerie = [...new Set(values.galerie)];
  if (galerie.length > PESTERI_LIMITS.galerie) {
    fieldErrors.galerie = `Galeria poate avea cel mult ${PESTERI_LIMITS.galerie} imagini.`;
  } else if (!galerie.every(isImageUrl)) {
    fieldErrors.galerie = "Galeria conține o adresă de imagine nepermisă.";
  }

  const videouriYoutube = values.videouriYoutube;
  const videouriError = validateGalerieVideoItems(
    videouriYoutube,
    PESTERI_LIMITS.videouriYoutube,
  );
  if (videouriError) {
    fieldErrors.videouriYoutube = videouriError;
  }

  const data: TablesInsert<"pesteri"> = {
    titlu: values.titlu,
    slug: values.slug,
    rezumat: values.rezumat || null,
    locatie: values.locatie || null,
    descriere: values.descriere,
    imagine_coperta: values.imagineCoperta || null,
    galerie,
    videouri_youtube: galerieVideoToDb(videouriYoutube),
    dezvoltare_m: values.dezvoltareM,
    denivelare_total_m: values.denivelareTotalM,
    denivelare_pozitiva_m: values.denivelarePozitivaM,
    denivelare_negativa_m: values.denivelareNegativaM,
    extensie_m: values.extensieM,
    altitudine_absoluta_m: values.altitudineAbsolutaM,
    altitudine_relativa_m: values.altitudineRelativaM,
    publicat: values.publicat,
  };

  return {
    values,
    fieldErrors,
    hasErrors: Object.keys(fieldErrors).length > 0,
    data,
  };
}

function revalidatePesteri() {
  revalidatePath(PESTERI_PUBLIC_PATH, "layout");
  // Noutățile afișează peșterile legate (titlu/copertă) — le reîmprospătăm și pe ele.
  revalidatePath(NOUTATI_PUBLIC_PATH, "layout");
  revalidatePath(PESTERI_ADMIN_PATH, "layout");
  revalidatePath("/admin");
}

function saveErrorMessage(error: { code?: string; message: string }, slug: string) {
  if (error.code === "23505") {
    return `Există deja o peșteră cu slug-ul „${slug}”.`;
  }
  return `Nu s-a putut salva: ${error.message}`;
}

export async function createPesteraEntry(
  _previous: PesteraFormState,
  formData: FormData,
): Promise<PesteraFormState> {
  await requireModeratorPanel();

  const parsed = parsePesteraForm(formData);
  if (parsed.hasErrors) {
    return { fieldErrors: parsed.fieldErrors, values: parsed.values };
  }

  const supabase = await createClient();
  let ordine: number;
  try {
    ordine = await getNextPesteraOrdine();
  } catch (err) {
    return {
      values: parsed.values,
      error: err instanceof Error ? err.message : "Nu s-a putut determina ordinea.",
    };
  }

  const { error } = await supabase.from("pesteri").insert({ ...parsed.data, ordine });

  if (error) {
    return {
      values: parsed.values,
      error: saveErrorMessage(error, parsed.data.slug),
    };
  }

  revalidatePesteri();
  redirect(`${PESTERI_ADMIN_PATH}?adminToast=pestera-created`);
}

export type ReorderPesteriState = { error?: string } | undefined;

export async function reorderPesteriAction(orderedIds: number[]): Promise<ReorderPesteriState> {
  await requireModeratorPanel();

  if (!orderedIds.length) {
    return { error: "Lista de ordine este goală." };
  }

  if (!orderedIds.every((id) => Number.isInteger(id) && id > 0)) {
    return { error: "Id-uri invalide în lista de ordine." };
  }

  if (new Set(orderedIds).size !== orderedIds.length) {
    return { error: "Lista de ordine conține duplicate." };
  }

  const supabase = await createClient();
  const { data: rows, error: fetchError } = await supabase.from("pesteri").select("id");

  if (fetchError) {
    return { error: `Nu s-au putut încărca peșterile: ${fetchError.message}` };
  }

  const existingIds = new Set((rows ?? []).map((row) => row.id));
  if (existingIds.size !== orderedIds.length) {
    return { error: "Lista de ordine nu corespunde peșterilor existente." };
  }

  for (const id of orderedIds) {
    if (!existingIds.has(id)) {
      return { error: "Lista de ordine conține id-uri necunoscute." };
    }
  }

  const updates = await Promise.all(
    orderedIds.map((id, index) =>
      supabase.from("pesteri").update({ ordine: index + 1 }).eq("id", id),
    ),
  );

  const failed = updates.find((result) => result.error);
  if (failed?.error) {
    return { error: `Nu s-a putut salva ordinea: ${failed.error.message}` };
  }

  revalidatePesteri();
  return {};
}

export async function updatePesteraEntry(
  id: number,
  _previous: PesteraFormState,
  formData: FormData,
): Promise<PesteraFormState> {
  await requireModeratorPanel();

  const parsed = parsePesteraForm(formData);
  if (parsed.hasErrors) {
    return { fieldErrors: parsed.fieldErrors, values: parsed.values };
  }

  const supabase = await createClient();
  const { error, data } = await supabase
    .from("pesteri")
    .update(parsed.data)
    .eq("id", id)
    .select("id");

  if (error) {
    return {
      values: parsed.values,
      error: saveErrorMessage(error, parsed.data.slug),
    };
  }

  if (!data || data.length === 0) {
    return {
      values: parsed.values,
      error: "Peștera nu a fost găsită sau nu ai drepturi să o modifici.",
    };
  }

  revalidatePesteri();
  redirect(`${PESTERI_ADMIN_PATH}?adminToast=pestera-saved`);
}

export async function setPesteraPublicat(
  id: number,
  publicat: boolean,
): Promise<{ error?: string }> {
  await requireModeratorPanel();

  if (!Number.isInteger(id) || id <= 0) {
    return { error: "Id invalid." };
  }

  const supabase = await createClient();
  const { error, data } = await supabase
    .from("pesteri")
    .update({ publicat })
    .eq("id", id)
    .select("id");

  if (error) {
    return { error: `Nu s-a putut actualiza: ${error.message}` };
  }

  if (!data || data.length === 0) {
    return { error: "Peștera nu a fost găsită sau nu ai drepturi să o modifici." };
  }

  revalidatePesteri();
  return {};
}

export async function deletePesteraEntry(formData: FormData) {
  await requireModeratorPanel();

  const id = Number(formData.get("id"));
  if (!Number.isInteger(id) || id <= 0) {
    throw new Error("Id invalid.");
  }

  const supabase = await createClient();
  const { error } = await supabase.from("pesteri").delete().eq("id", id);

  if (error) {
    throw new Error(`Nu s-a putut șterge: ${error.message}`);
  }

  revalidatePesteri();
  redirect(`${PESTERI_ADMIN_PATH}?adminToast=pestera-deleted`);
}
