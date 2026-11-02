"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireModeratorPanel } from "@/lib/admin/auth";
import {
  isNoutateCategorie,
  NOUTATI_ADMIN_PATH,
  NOUTATI_CATEGORIE_DEFAULT,
  NOUTATI_LIMITS,
  NOUTATI_PUBLIC_PATH,
  NOUTATE_SLUG_RE,
  slugifyTitlu,
} from "@/lib/noutati";
import { isAllowedPublicImageUrl } from "@/lib/storage-images";
import { isEmptyNoutateHtml, sanitizeNoutateHtml } from "@/lib/noutati-html";
import {
  galerieVideoToDb,
  parseGalerieVideoForm,
  validateGalerieVideoItems,
  type GalerieVideoItem,
} from "@/lib/galerie-video";
import { getPesteraIdsForNoutate, setNoutatePesteri } from "@/lib/noutati-pesteri-data";
import { PESTERI_PUBLIC_PATH } from "@/lib/pesteri";
import { createClient } from "@/lib/supabase/server";
import type { TablesInsert } from "@/lib/supabase/database.types";

type FieldName =
  | "titlu"
  | "slug"
  | "dataAfisata"
  | "rezumat"
  | "continut"
  | "imagineCoperta"
  | "categorie"
  | "galerie"
  | "videouriYoutube"
  | "pesteraIds"
  | "publicat";

export type NoutateFormValues = {
  titlu: string;
  slug: string;
  dataAfisata: string;
  rezumat: string;
  continut: string;
  imagineCoperta: string;
  categorie: string;
  galerie: string[];
  videouriYoutube: GalerieVideoItem[];
  pesteraIds: number[];
  publicat: boolean;
};

export type NoutateFormState =
  | {
      error?: string;
      fieldErrors?: Partial<Record<FieldName, string>>;
      values?: NoutateFormValues;
    }
  | undefined;

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

function isImageUrl(value: string) {
  return isAllowedPublicImageUrl(value);
}

function parseNoutateForm(formData: FormData) {
  const values: NoutateFormValues = {
    titlu: String(formData.get("titlu") ?? "").trim(),
    slug: String(formData.get("slug") ?? "").trim().toLowerCase(),
    dataAfisata: String(formData.get("dataAfisata") ?? "").trim(),
    rezumat: String(formData.get("rezumat") ?? "").replace(/\r\n/g, "\n").trim(),
    continut: sanitizeNoutateHtml(String(formData.get("continut") ?? "")),
    imagineCoperta: String(formData.get("imagineCoperta") ?? "").trim(),
    categorie: String(formData.get("categorie") ?? "").trim(),
    galerie: formData.getAll("galerie").map(String).filter(Boolean),
    videouriYoutube: parseGalerieVideoForm(formData),
    pesteraIds: [
      ...new Set(
        formData
          .getAll("pesteraIds")
          .map((value) => Number(value))
          .filter((id) => Number.isInteger(id) && id > 0),
      ),
    ],
    publicat: formData.get("publicat") === "1",
  };
  const fieldErrors: NonNullable<NoutateFormState>["fieldErrors"] = {};

  if (!values.titlu) {
    fieldErrors.titlu = "Titlul nu poate fi gol.";
  } else if (values.titlu.length > NOUTATI_LIMITS.titlu) {
    fieldErrors.titlu = `Titlul nu poate depăși ${NOUTATI_LIMITS.titlu} de caractere.`;
  }

  if (!values.slug) {
    values.slug = slugifyTitlu(values.titlu);
  }
  if (!values.slug) {
    fieldErrors.slug = "Slug-ul nu poate fi gol.";
  } else if (!NOUTATE_SLUG_RE.test(values.slug) || values.slug.length > NOUTATI_LIMITS.slug) {
    fieldErrors.slug =
      "Slug-ul poate conține doar litere mici, cifre și cratime (max. 80 caractere).";
  }

  let dataAfisata: string | null = null;
  if (values.dataAfisata) {
    const valid =
      DATE_RE.test(values.dataAfisata) &&
      !Number.isNaN(new Date(`${values.dataAfisata}T00:00:00Z`).getTime());
    if (!valid) {
      fieldErrors.dataAfisata = "Data nu este validă.";
    } else {
      dataAfisata = values.dataAfisata;
    }
  }

  if (values.rezumat.length > NOUTATI_LIMITS.rezumat) {
    fieldErrors.rezumat = `Rezumatul nu poate depăși ${NOUTATI_LIMITS.rezumat} de caractere.`;
  }

  if (isEmptyNoutateHtml(values.continut)) {
    fieldErrors.continut = "Conținutul nu poate fi gol.";
  }

  if (values.imagineCoperta && !isImageUrl(values.imagineCoperta)) {
    fieldErrors.imagineCoperta = "Imaginea de copertă nu este o adresă permisă.";
  }

  if (!values.categorie) {
    values.categorie = NOUTATI_CATEGORIE_DEFAULT;
  }
  if (!isNoutateCategorie(values.categorie)) {
    fieldErrors.categorie = "Alege o categorie din listă.";
  }

  const galerie = [...new Set(values.galerie)];
  if (galerie.length > NOUTATI_LIMITS.galerie) {
    fieldErrors.galerie = `Galeria poate avea cel mult ${NOUTATI_LIMITS.galerie} imagini.`;
  } else if (!galerie.every(isImageUrl)) {
    fieldErrors.galerie = "Galeria conține o adresă de imagine nepermisă.";
  }

  const videouriYoutube = values.videouriYoutube;
  const videouriError = validateGalerieVideoItems(
    videouriYoutube,
    NOUTATI_LIMITS.videouriYoutube,
  );
  if (videouriError) {
    fieldErrors.videouriYoutube = videouriError;
  }

  if (values.pesteraIds.length > NOUTATI_LIMITS.pesteriLegate) {
    fieldErrors.pesteraIds = `Poți lega cel mult ${NOUTATI_LIMITS.pesteriLegate} peșteri.`;
  }

  const data: TablesInsert<"noutati"> = {
    titlu: values.titlu,
    slug: values.slug,
    data_afisata: dataAfisata,
    rezumat: values.rezumat || null,
    continut: values.continut,
    imagine_coperta: values.imagineCoperta || null,
    etichete: [values.categorie],
    galerie,
    videouri_youtube: galerieVideoToDb(videouriYoutube),
    publicat: values.publicat,
  };

  return {
    values,
    fieldErrors,
    hasErrors: Object.keys(fieldErrors).length > 0,
    data,
    pesteraIds: values.pesteraIds,
  };
}

async function validatePesteraIds(
  supabase: Awaited<ReturnType<typeof createClient>>,
  pesteraIds: number[],
) {
  if (pesteraIds.length === 0) {
    return null;
  }

  const { data, error } = await supabase.from("pesteri").select("id").in("id", pesteraIds);

  if (error) {
    return `Nu s-au putut verifica peșterile: ${error.message}`;
  }

  if (data.length !== pesteraIds.length) {
    return "Una sau mai multe peșteri selectate nu există.";
  }

  return null;
}

function sameIdSet(left: number[], right: number[]) {
  if (left.length !== right.length) {
    return false;
  }
  const a = [...left].sort((x, y) => x - y);
  const b = [...right].sort((x, y) => x - y);
  return a.every((id, index) => id === b[index]);
}

function revalidateNoutati() {
  revalidatePath(NOUTATI_PUBLIC_PATH, "layout");
  revalidatePath("/");
  revalidatePath(NOUTATI_ADMIN_PATH, "layout");
  revalidatePath(PESTERI_PUBLIC_PATH, "layout");
  revalidatePath("/admin");
}

function saveErrorMessage(error: { code?: string; message: string }, slug: string) {
  if (error.code === "23505") {
    return `Există deja o noutate cu slug-ul „${slug}”.`;
  }
  return `Nu s-a putut salva: ${error.message}`;
}

export async function createNoutateEntry(
  _previous: NoutateFormState,
  formData: FormData,
): Promise<NoutateFormState> {
  await requireModeratorPanel();

  const parsed = parseNoutateForm(formData);
  if (parsed.hasErrors) {
    return { fieldErrors: parsed.fieldErrors, values: parsed.values };
  }

  const supabase = await createClient();
  const pesteraError = await validatePesteraIds(supabase, parsed.pesteraIds);
  if (pesteraError) {
    return {
      values: parsed.values,
      fieldErrors: { pesteraIds: pesteraError },
    };
  }

  const { data: created, error } = await supabase
    .from("noutati")
    .insert(parsed.data)
    .select("id")
    .single();

  if (error) {
    return {
      values: parsed.values,
      error: saveErrorMessage(error, parsed.data.slug),
    };
  }

  try {
    await setNoutatePesteri(created.id, parsed.pesteraIds);
  } catch (linkError) {
    return {
      values: parsed.values,
      fieldErrors: {
        pesteraIds:
          linkError instanceof Error ? linkError.message : "Nu s-au putut salva peșterile.",
      },
    };
  }

  revalidateNoutati();
  redirect(`${NOUTATI_ADMIN_PATH}?adminToast=noutati-created`);
}

export async function updateNoutateEntry(
  id: number,
  _previous: NoutateFormState,
  formData: FormData,
): Promise<NoutateFormState> {
  await requireModeratorPanel();

  const parsed = parseNoutateForm(formData);
  if (parsed.hasErrors) {
    return { fieldErrors: parsed.fieldErrors, values: parsed.values };
  }

  const supabase = await createClient();
  const pesteraError = await validatePesteraIds(supabase, parsed.pesteraIds);
  if (pesteraError) {
    return {
      values: parsed.values,
      fieldErrors: { pesteraIds: pesteraError },
    };
  }

  const currentPesteraIds = await getPesteraIdsForNoutate(id);
  if (!sameIdSet(currentPesteraIds, parsed.pesteraIds)) {
    const { error: archiveError } = await supabase.rpc("arhiveaza_noutate_curenta", {
      p_id: id,
    });
    if (archiveError) {
      return {
        values: parsed.values,
        error: `Nu s-a putut păstra versiunea anterioară: ${archiveError.message}`,
      };
    }
  }

  const { error, data } = await supabase
    .from("noutati")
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
      error: "Noutatea nu a fost găsită sau nu ai drepturi să o modifici.",
    };
  }

  try {
    await setNoutatePesteri(id, parsed.pesteraIds);
  } catch (linkError) {
    return {
      values: parsed.values,
      fieldErrors: {
        pesteraIds:
          linkError instanceof Error ? linkError.message : "Nu s-au putut salva peșterile.",
      },
    };
  }

  revalidateNoutati();
  redirect(`${NOUTATI_ADMIN_PATH}?adminToast=noutati-saved`);
}

export async function setNoutatePublicat(
  id: number,
  publicat: boolean,
): Promise<{ error?: string }> {
  await requireModeratorPanel();

  if (!Number.isInteger(id) || id <= 0) {
    return { error: "Id invalid." };
  }

  const supabase = await createClient();
  const { error, data } = await supabase
    .from("noutati")
    .update({ publicat })
    .eq("id", id)
    .select("id");

  if (error) {
    return { error: `Nu s-a putut actualiza: ${error.message}` };
  }

  if (!data || data.length === 0) {
    return { error: "Noutatea nu a fost găsită sau nu ai drepturi să o modifici." };
  }

  revalidateNoutati();
  return {};
}

export async function deleteNoutateEntry(formData: FormData) {
  await requireModeratorPanel();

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
  redirect(`${NOUTATI_ADMIN_PATH}?adminToast=noutati-deleted`);
}
