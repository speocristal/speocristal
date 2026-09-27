"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/admin/auth";
import {
  isPaginaHeroSectionSlug,
  isValidPaginaHeroCtaHref,
  PAGINA_HERO_PUBLIC_PATHS,
  PAGINA_HERO_SECTION_HEADER_PATHS,
  PAGINA_HERO_SECTION_LIST_PATHS,
  PAGINI_HERO_BUCKET,
  PAGINI_HERO_LIMITS,
  type PaginaHeroSectionSlug,
} from "@/lib/pagini-hero";
import { getPaginaHeroRow } from "@/lib/pagini-hero-data";
import { isPublicStorageImageUrl } from "@/lib/storage-images";
import { createClient } from "@/lib/supabase/server";
import type { TablesInsert } from "@/lib/supabase/database.types";

type FieldName =
  | "eticheta"
  | "titlu"
  | "titluSufix"
  | "descriere"
  | "ctaText"
  | "ctaHref"
  | "footerStanga"
  | "imagineUrl"
  | "imagineAlt"
  | "metaTitle"
  | "metaDescription";

export type PaginaHeroFormValues = {
  eticheta: string;
  titlu: string;
  titluSufix: string;
  descriere: string;
  ctaText: string;
  ctaHref: string;
  footerStanga: string;
  imagineUrl: string;
  imagineAlt: string;
  metaTitle: string;
  metaDescription: string;
};

export type PaginaHeroFormState =
  | {
      error?: string;
      fieldErrors?: Partial<Record<FieldName, string>>;
      values?: PaginaHeroFormValues;
      success?: boolean;
    }
  | undefined;

function trimOrEmpty(value: FormDataEntryValue | null) {
  return String(value ?? "").trim();
}

function optionalText(value: string) {
  return value.length > 0 ? value : null;
}

function parseForm(formData: FormData): PaginaHeroFormValues {
  return {
    eticheta: trimOrEmpty(formData.get("eticheta")),
    titlu: trimOrEmpty(formData.get("titlu")),
    titluSufix: trimOrEmpty(formData.get("titluSufix")) || ".",
    descriere: trimOrEmpty(formData.get("descriere")),
    ctaText: trimOrEmpty(formData.get("ctaText")),
    ctaHref: trimOrEmpty(formData.get("ctaHref")),
    footerStanga: trimOrEmpty(formData.get("footerStanga")),
    imagineUrl: trimOrEmpty(formData.get("imagineUrl")),
    imagineAlt: trimOrEmpty(formData.get("imagineAlt")),
    metaTitle: trimOrEmpty(formData.get("metaTitle")),
    metaDescription: trimOrEmpty(formData.get("metaDescription")),
  };
}

function validate(slug: PaginaHeroSectionSlug, values: PaginaHeroFormValues) {
  const fieldErrors: NonNullable<PaginaHeroFormState>["fieldErrors"] = {};
  const L = PAGINI_HERO_LIMITS;

  if (!values.eticheta) {
    fieldErrors.eticheta = "Eticheta este obligatorie.";
  } else if (values.eticheta.length > L.eticheta) {
    fieldErrors.eticheta = `Maximum ${L.eticheta} caractere.`;
  }

  if (!values.titlu) {
    fieldErrors.titlu = "Titlul este obligatoriu.";
  } else if (values.titlu.length > L.titlu) {
    fieldErrors.titlu = `Maximum ${L.titlu} caractere.`;
  }

  if (values.titluSufix.length > L.titluSufix) {
    fieldErrors.titluSufix = `Maximum ${L.titluSufix} caractere.`;
  }

  if (values.descriere.length > L.descriere) {
    fieldErrors.descriere = `Maximum ${L.descriere} caractere.`;
  }

  if (values.ctaText.length > L.ctaText) {
    fieldErrors.ctaText = `Maximum ${L.ctaText} caractere.`;
  }

  if (values.ctaHref && !isValidPaginaHeroCtaHref(values.ctaHref)) {
    fieldErrors.ctaHref = "Link invalid (folosește #, /, mailto: sau https://).";
  } else if (values.ctaHref.length > L.ctaHref) {
    fieldErrors.ctaHref = `Maximum ${L.ctaHref} caractere.`;
  }

  if (values.footerStanga.length > L.footerStanga) {
    fieldErrors.footerStanga = `Maximum ${L.footerStanga} caractere.`;
  }

  if (!values.imagineAlt) {
    fieldErrors.imagineAlt = "Textul alternativ al imaginii este obligatoriu.";
  } else if (values.imagineAlt.length > L.imagineAlt) {
    fieldErrors.imagineAlt = `Maximum ${L.imagineAlt} caractere.`;
  }

  if (
    values.imagineUrl &&
    !isPublicStorageImageUrl(values.imagineUrl, PAGINI_HERO_BUCKET)
  ) {
    fieldErrors.imagineUrl = "Imaginea trebuie încărcată din admin.";
  }

  if (values.metaTitle.length > L.metaTitle) {
    fieldErrors.metaTitle = `Maximum ${L.metaTitle} caractere.`;
  }

  if (values.metaDescription.length > L.metaDescription) {
    fieldErrors.metaDescription = `Maximum ${L.metaDescription} caractere.`;
  }

  return fieldErrors;
}

function revalidateAfterSave(slug: PaginaHeroSectionSlug) {
  revalidatePath(PAGINA_HERO_PUBLIC_PATHS[slug], "layout");
  revalidatePath(PAGINA_HERO_SECTION_LIST_PATHS[slug], "layout");
  revalidatePath(PAGINA_HERO_SECTION_HEADER_PATHS[slug]);
}

export async function savePaginaHeroAction(
  _previous: PaginaHeroFormState,
  formData: FormData,
): Promise<PaginaHeroFormState> {
  await requireAdmin();

  const slugRaw = trimOrEmpty(formData.get("slug"));
  if (!isPaginaHeroSectionSlug(slugRaw)) {
    return { error: "Pagină necunoscută." };
  }
  const slug = slugRaw;

  const values = parseForm(formData);
  const fieldErrors = validate(slug, values);
  if (Object.keys(fieldErrors).length > 0) {
    return { fieldErrors, values };
  }

  const payload: TablesInsert<"pagini_hero"> = {
    slug,
    eticheta: values.eticheta,
    titlu: values.titlu,
    titlu_linie2: null,
    titlu_sufix: values.titluSufix || ".",
    descriere: values.descriere,
    cta_text: values.ctaText,
    cta_href: values.ctaHref || "#",
    cta2_text: null,
    cta2_href: null,
    footer_stanga: values.footerStanga,
    imagine_url: optionalText(values.imagineUrl),
    imagine_alt: values.imagineAlt,
    card_eticheta: null,
    card_text: null,
    meta_title: optionalText(values.metaTitle),
    meta_description: optionalText(values.metaDescription),
  };

  const supabase = await createClient();
  const existing = await getPaginaHeroRow(slug);

  if (existing) {
    payload.titlu_linie2 = existing.titlu_linie2;
    payload.cta2_text = existing.cta2_text;
    payload.cta2_href = existing.cta2_href;
    payload.card_eticheta = existing.card_eticheta;
    payload.card_text = existing.card_text;
  }

  const { error } = existing
    ? await supabase.from("pagini_hero").update(payload).eq("slug", slug)
    : await supabase.from("pagini_hero").insert(payload);

  if (error) {
    return {
      error: `Nu s-a putut salva: ${error.message}`,
      values,
    };
  }

  revalidateAfterSave(slug);
  return { success: true, values };
}
