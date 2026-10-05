"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/admin/auth";
import {
  PESTERA_SLUG_RE,
  PESTERI_ADMIN_PATH,
  PESTERI_BUCKET,
  PESTERI_LIMITS,
  PESTERI_PUBLIC_PATH,
  slugifyTitlu,
} from "@/lib/pesteri";
import { isEmptyNoutateHtml, sanitizeNoutateHtml } from "@/lib/noutati-html";
import { isAllowedPublicImageUrl } from "@/lib/storage-images";
import { createClient } from "@/lib/supabase/server";
import { isYoutubeVideoId } from "@/lib/youtube";
import type { TablesInsert } from "@/lib/supabase/database.types";

type FieldName =
  | "titlu"
  | "slug"
  | "rezumat"
  | "locatie"
  | "descriere"
  | "imagineCoperta"
  | "galerie"
  | "videouriYoutube";

export type PesteraFormValues = {
  titlu: string;
  slug: string;
  rezumat: string;
  locatie: string;
  descriere: string;
  imagineCoperta: string;
  galerie: string[];
  videouriYoutube: string[];
};

export type PesteraFormState =
  | {
      error?: string;
      fieldErrors?: Partial<Record<FieldName, string>>;
      values?: PesteraFormValues;
    }
  | undefined;

function isImageUrl(value: string) {
  return isAllowedPublicImageUrl(value, PESTERI_BUCKET);
}

function parsePesteraForm(formData: FormData) {
  const values: PesteraFormValues = {
    titlu: String(formData.get("titlu") ?? "").trim(),
    slug: String(formData.get("slug") ?? "").trim().toLowerCase(),
    rezumat: String(formData.get("rezumat") ?? "").replace(/\r\n/g, "\n").trim(),
    locatie: String(formData.get("locatie") ?? "").trim(),
    descriere: sanitizeNoutateHtml(String(formData.get("descriere") ?? "")),
    imagineCoperta: String(formData.get("imagineCoperta") ?? "").trim(),
    galerie: formData.getAll("galerie").map(String).filter(Boolean),
    videouriYoutube: formData.getAll("videouriYoutube").map(String).filter(Boolean),
  };
  const fieldErrors: NonNullable<PesteraFormState>["fieldErrors"] = {};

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

  const videouriYoutube = [...new Set(values.videouriYoutube)];
  if (videouriYoutube.length > PESTERI_LIMITS.videouriYoutube) {
    fieldErrors.videouriYoutube = `Poți adăuga cel mult ${PESTERI_LIMITS.videouriYoutube} video-uri.`;
  } else if (!videouriYoutube.every(isYoutubeVideoId)) {
    fieldErrors.videouriYoutube = "Lista conține un link YouTube invalid.";
  }

  const data: TablesInsert<"pesteri"> = {
    titlu: values.titlu,
    slug: values.slug,
    rezumat: values.rezumat || null,
    locatie: values.locatie || null,
    descriere: values.descriere,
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

function revalidatePesteri() {
  revalidatePath(PESTERI_PUBLIC_PATH, "layout");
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
  await requireAdmin();

  const parsed = parsePesteraForm(formData);
  if (parsed.hasErrors) {
    return { fieldErrors: parsed.fieldErrors, values: parsed.values };
  }

  const supabase = await createClient();
  const { error } = await supabase.from("pesteri").insert(parsed.data);

  if (error) {
    return {
      values: parsed.values,
      error: saveErrorMessage(error, parsed.data.slug),
    };
  }

  revalidatePesteri();
  redirect(`${PESTERI_ADMIN_PATH}?adminToast=pestera-created`);
}

export async function updatePesteraEntry(
  id: number,
  _previous: PesteraFormState,
  formData: FormData,
): Promise<PesteraFormState> {
  await requireAdmin();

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

export async function deletePesteraEntry(formData: FormData) {
  await requireAdmin();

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
