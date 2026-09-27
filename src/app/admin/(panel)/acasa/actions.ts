"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/admin/auth";
import { createClient } from "@/lib/supabase/server";
import { isPublicStorageImageUrl } from "@/lib/storage-images";
import { PAGINI_HERO_BUCKET } from "@/lib/pagini-hero";

const MAX_FAQ = 20;
const MAX_SPONSORI = 24;
const MAX_INTREBARE = 300;
const MAX_RASPUNS = 2000;
const MAX_NUME = 120;
const MAX_URL = 500;

export type HomeFaqFormState =
  | {
      error?: string;
      fieldErrors?: Partial<Record<"faq", string>>;
      success?: boolean;
    }
  | undefined;

export type HomeSponsorsFormState =
  | {
      error?: string;
      fieldErrors?: Partial<Record<"sponsori", string>>;
      success?: boolean;
    }
  | undefined;

function parseFaq(formData: FormData) {
  const intrebari = formData.getAll("faq_intrebare").map((v) => String(v).trim());
  const raspunsuri = formData.getAll("faq_raspuns").map((v) => String(v).trim());
  const count = Math.max(intrebari.length, raspunsuri.length);
  const rows: { intrebare: string; raspuns: string; ordine: number }[] = [];

  for (let i = 0; i < count; i++) {
    const intrebare = intrebari[i] ?? "";
    const raspuns = raspunsuri[i] ?? "";
    if (!intrebare && !raspuns) {
      continue;
    }
    rows.push({ intrebare, raspuns, ordine: i + 1 });
  }
  return rows;
}

function parseSponsori(formData: FormData) {
  const numeList = formData.getAll("sponsor_nume").map((v) => String(v).trim());
  const urlList = formData.getAll("sponsor_url").map((v) => String(v).trim());
  const logoList = formData.getAll("sponsor_logo_url").map((v) => String(v).trim());
  const count = Math.max(numeList.length, urlList.length, logoList.length);
  const rows: { nume: string; url: string | null; logo_url: string | null; ordine: number }[] = [];

  for (let i = 0; i < count; i++) {
    const nume = numeList[i] ?? "";
    const url = urlList[i] ?? "";
    const logo_url = logoList[i] ?? "";
    if (!nume && !url && !logo_url) {
      continue;
    }
    rows.push({
      nume,
      url: url || null,
      logo_url: logo_url || null,
      ordine: i + 1,
    });
  }
  return rows;
}

function isValidHttpUrl(value: string) {
  if (!value) {
    return true;
  }
  try {
    const url = new URL(value);
    return url.protocol === "http:" || url.protocol === "https:";
  } catch {
    return false;
  }
}

function revalidateHomeAdmin() {
  revalidatePath("/");
  revalidatePath("/", "layout");
  revalidatePath("/admin/acasa/faq");
  revalidatePath("/admin/acasa/sponsori");
}

export async function saveHomeFaqAction(
  _prev: HomeFaqFormState,
  formData: FormData,
): Promise<HomeFaqFormState> {
  await requireAdmin();

  const faq = parseFaq(formData);
  const fieldErrors: NonNullable<HomeFaqFormState>["fieldErrors"] = {};

  if (faq.length === 0) {
    fieldErrors.faq = "Adaugă cel puțin o întrebare FAQ.";
  } else if (faq.length > MAX_FAQ) {
    fieldErrors.faq = `Maximum ${MAX_FAQ} întrebări.`;
  }

  for (const row of faq) {
    if (row.intrebare.length < 3) {
      fieldErrors.faq = "Fiecare întrebare trebuie să aibă cel puțin 3 caractere.";
      break;
    }
    if (row.intrebare.length > MAX_INTREBARE) {
      fieldErrors.faq = `Întrebările pot avea cel mult ${MAX_INTREBARE} caractere.`;
      break;
    }
    if (row.raspuns.length < 10) {
      fieldErrors.faq = "Fiecare răspuns trebuie să aibă cel puțin 10 caractere.";
      break;
    }
    if (row.raspuns.length > MAX_RASPUNS) {
      fieldErrors.faq = `Răspunsurile pot avea cel mult ${MAX_RASPUNS} caractere.`;
      break;
    }
  }

  if (Object.keys(fieldErrors).length > 0) {
    return { fieldErrors };
  }

  const supabase = await createClient();
  const { error: deleteFaqError } = await supabase.from("home_faq").delete().neq("id", 0);
  if (deleteFaqError) {
    return { error: "Nu s-a putut actualiza FAQ-ul." };
  }

  const { error: insertFaqError } = await supabase.from("home_faq").insert(faq);
  if (insertFaqError) {
    return { error: "Nu s-a putut salva FAQ-ul." };
  }

  revalidateHomeAdmin();
  return { success: true };
}

export async function saveHomeSponsorsAction(
  _prev: HomeSponsorsFormState,
  formData: FormData,
): Promise<HomeSponsorsFormState> {
  await requireAdmin();

  const sponsori = parseSponsori(formData);
  const fieldErrors: NonNullable<HomeSponsorsFormState>["fieldErrors"] = {};

  if (sponsori.length > MAX_SPONSORI) {
    fieldErrors.sponsori = `Maximum ${MAX_SPONSORI} sponsori.`;
  }

  for (const row of sponsori) {
    if (row.nume.length < 2) {
      fieldErrors.sponsori = "Fiecare sponsor trebuie să aibă un nume (min. 2 caractere).";
      break;
    }
    if (row.nume.length > MAX_NUME) {
      fieldErrors.sponsori = `Numele sponsorilor pot avea cel mult ${MAX_NUME} caractere.`;
      break;
    }
    if (row.url && (!isValidHttpUrl(row.url) || row.url.length > MAX_URL)) {
      fieldErrors.sponsori = "Linkurile sponsorilor trebuie să fie URL-uri https:// valide.";
      break;
    }
    if (row.logo_url && !isPublicStorageImageUrl(row.logo_url, PAGINI_HERO_BUCKET)) {
      fieldErrors.sponsori = "Logo-urile trebuie încărcate din admin (Storage).";
      break;
    }
  }

  if (Object.keys(fieldErrors).length > 0) {
    return { fieldErrors };
  }

  const supabase = await createClient();
  const { error: deleteSponsoriError } = await supabase.from("home_sponsori").delete().neq("id", 0);
  if (deleteSponsoriError) {
    return { error: "Nu s-a putut actualiza lista de sponsori." };
  }

  if (sponsori.length > 0) {
    const { error: insertSponsoriError } = await supabase.from("home_sponsori").insert(sponsori);
    if (insertSponsoriError) {
      return { error: "Nu s-a putut salva lista de sponsori." };
    }
  }

  revalidateHomeAdmin();
  return { success: true };
}
