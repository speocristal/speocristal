"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/admin/auth";
import {
  NOUTATI_ADMIN_PATH,
  NOUTATI_LIMITS,
  NOUTATI_PUBLIC_PATH,
  NOUTATE_SLUG_RE,
  slugifyTitlu,
} from "@/lib/noutati";
import { isEmptyNoutateHtml, sanitizeNoutateHtml } from "@/lib/noutati-html";
import { isYoutubeVideoId } from "@/lib/youtube";
import { createClient } from "@/lib/supabase/server";
import type { TablesInsert } from "@/lib/supabase/database.types";

type FieldName =
  | "titlu"
  | "slug"
  | "dataAfisata"
  | "rezumat"
  | "continut"
  | "imagineCoperta"
  | "galerie"
  | "videouriYoutube";

export type NoutateFormValues = {
  titlu: string;
  slug: string;
  dataAfisata: string;
  rezumat: string;
  continut: string;
  imagineCoperta: string;
  galerie: string[];
  videouriYoutube: string[];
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
  try {
    const url = new URL(value);
    const base = new URL(process.env.NEXT_PUBLIC_SUPABASE_URL ?? "");
    return (
      url.protocol === "https:" &&
      url.host === base.host &&
      url.pathname.startsWith("/storage/v1/object/public/noutati/")
    );
  } catch {
    return false;
  }
}

function parseNoutateForm(formData: FormData) {
  const values: NoutateFormValues = {
    titlu: String(formData.get("titlu") ?? "").trim(),
    slug: String(formData.get("slug") ?? "").trim().toLowerCase(),
    dataAfisata: String(formData.get("dataAfisata") ?? "").trim(),
    rezumat: String(formData.get("rezumat") ?? "").replace(/\r\n/g, "\n").trim(),
    continut: sanitizeNoutateHtml(String(formData.get("continut") ?? "")),
    imagineCoperta: String(formData.get("imagineCoperta") ?? "").trim(),
    galerie: formData.getAll("galerie").map(String).filter(Boolean),
    videouriYoutube: formData.getAll("videouriYoutube").map(String).filter(Boolean),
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

  const galerie = [...new Set(values.galerie)];
  if (galerie.length > NOUTATI_LIMITS.galerie) {
    fieldErrors.galerie = `Galeria poate avea cel mult ${NOUTATI_LIMITS.galerie} imagini.`;
  } else if (!galerie.every(isImageUrl)) {
    fieldErrors.galerie = "Galeria conține o adresă de imagine nepermisă.";
  }

  const videouriYoutube = [...new Set(values.videouriYoutube)];
  if (videouriYoutube.length > NOUTATI_LIMITS.videouriYoutube) {
    fieldErrors.videouriYoutube = `Poți adăuga cel mult ${NOUTATI_LIMITS.videouriYoutube} video-uri.`;
  } else if (!videouriYoutube.every(isYoutubeVideoId)) {
    fieldErrors.videouriYoutube = "Lista conține un link YouTube invalid.";
  }

  const data: TablesInsert<"noutati"> = {
    titlu: values.titlu,
    slug: values.slug,
    data_afisata: dataAfisata,
    rezumat: values.rezumat || null,
    continut: values.continut,
    imagine_coperta: values.imagineCoperta || null,
    galerie,
    videouri_youtube: videouriYoutube,
  };

  return {
    values,
    fieldErrors,
    hasErrors: Object.keys(fieldErrors).length > 0,
    data,
  };
}

function revalidateNoutati() {
  revalidatePath(NOUTATI_PUBLIC_PATH, "layout");
  revalidatePath(NOUTATI_ADMIN_PATH, "layout");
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
      error: saveErrorMessage(error, parsed.data.slug),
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
      error: saveErrorMessage(error, parsed.data.slug),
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
