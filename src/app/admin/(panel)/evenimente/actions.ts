"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireModeratorPanel } from "@/lib/admin/auth";
import {
  EVENIMENTE_ADMIN_PATH,
  EVENIMENTE_PUBLIC_PATH,
  EVENIMENTE_LIMITS,
  EVENIMENT_SLUG_RE,
  slugifyTitlu,
} from "@/lib/evenimente";
import { isEmptyNoutateHtml, sanitizeNoutateHtml } from "@/lib/noutati-html";
import { isAllowedPublicImageUrl } from "@/lib/storage-images";
import { createClient } from "@/lib/supabase/server";
import type { TablesInsert } from "@/lib/supabase/database.types";

type FieldName =
  | "titlu"
  | "slug"
  | "dataInceput"
  | "oraInceput"
  | "dataSfarsit"
  | "oraSfarsit"
  | "locatie"
  | "rezumat"
  | "descriere"
  | "imagineCoperta"
  | "publicat";

export type EvenimentFormValues = {
  titlu: string;
  slug: string;
  dataInceput: string;
  oraInceput: string;
  dataSfarsit: string;
  oraSfarsit: string;
  locatie: string;
  rezumat: string;
  descriere: string;
  imagineCoperta: string;
  publicat: boolean;
};

export type EvenimentFormState =
  | {
      error?: string;
      fieldErrors?: Partial<Record<FieldName, string>>;
      values?: EvenimentFormValues;
    }
  | undefined;

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const TIME_RE = /^([01]\d|2[0-3]):[0-5]\d$/;

function normalizeTime(value: string) {
  const trimmed = value.trim();
  if (!trimmed) {
    return "10:00";
  }
  const match = trimmed.match(/^(\d{1,2}):(\d{2})/);
  if (!match) {
    return null;
  }
  const hh = Number(match[1]);
  const mm = Number(match[2]);
  if (hh > 23 || mm > 59) {
    return null;
  }
  return `${String(hh).padStart(2, "0")}:${String(mm).padStart(2, "0")}`;
}

function compareSchedule(
  startDate: string,
  startTime: string,
  endDate: string | null,
  endTime: string | null,
) {
  if (!endDate) {
    return true;
  }
  if (endDate > startDate) {
    return true;
  }
  if (endDate < startDate) {
    return false;
  }
  if (!endTime) {
    return true;
  }
  return endTime >= startTime;
}

function parseEvenimentForm(formData: FormData) {
  const values: EvenimentFormValues = {
    titlu: String(formData.get("titlu") ?? "").trim(),
    slug: String(formData.get("slug") ?? "").trim().toLowerCase(),
    dataInceput: String(formData.get("dataInceput") ?? "").trim(),
    oraInceput: String(formData.get("oraInceput") ?? "").trim(),
    dataSfarsit: String(formData.get("dataSfarsit") ?? "").trim(),
    oraSfarsit: String(formData.get("oraSfarsit") ?? "").trim(),
    locatie: String(formData.get("locatie") ?? "").trim(),
    rezumat: String(formData.get("rezumat") ?? "").replace(/\r\n/g, "\n").trim(),
    descriere: sanitizeNoutateHtml(String(formData.get("descriere") ?? "")),
    imagineCoperta: String(formData.get("imagineCoperta") ?? "").trim(),
    publicat: formData.get("publicat") === "1",
  };

  const fieldErrors: NonNullable<EvenimentFormState>["fieldErrors"] = {};

  if (!values.titlu) {
    fieldErrors.titlu = "Titlul nu poate fi gol.";
  } else if (values.titlu.length > EVENIMENTE_LIMITS.titlu) {
    fieldErrors.titlu = `Titlul nu poate depăși ${EVENIMENTE_LIMITS.titlu} de caractere.`;
  }

  if (!values.slug) {
    values.slug = slugifyTitlu(values.titlu);
  }
  if (!values.slug) {
    fieldErrors.slug = "Slug-ul nu poate fi gol.";
  } else if (!EVENIMENT_SLUG_RE.test(values.slug) || values.slug.length > EVENIMENTE_LIMITS.slug) {
    fieldErrors.slug =
      "Slug-ul poate conține doar litere mici, cifre și cratime (max. 80 caractere).";
  }

  if (!DATE_RE.test(values.dataInceput)) {
    fieldErrors.dataInceput = "Data de început nu este validă.";
  }

  const oraInceput = normalizeTime(values.oraInceput);
  if (!oraInceput) {
    fieldErrors.oraInceput = "Ora de început nu este validă (ex. 10:00).";
  }

  let dataSfarsit: string | null = null;
  if (values.dataSfarsit) {
    if (!DATE_RE.test(values.dataSfarsit)) {
      fieldErrors.dataSfarsit = "Data de sfârșit nu este validă.";
    } else {
      dataSfarsit = values.dataSfarsit;
    }
  }

  let oraSfarsit: string | null = null;
  if (values.oraSfarsit) {
    oraSfarsit = normalizeTime(values.oraSfarsit);
    if (!oraSfarsit) {
      fieldErrors.oraSfarsit = "Ora de sfârșit nu este validă.";
    }
  }

  if (
    !fieldErrors.dataInceput &&
    !fieldErrors.oraInceput &&
    !fieldErrors.dataSfarsit &&
    !fieldErrors.oraSfarsit &&
    oraInceput &&
    !compareSchedule(values.dataInceput, oraInceput, dataSfarsit, oraSfarsit)
  ) {
    fieldErrors.dataSfarsit = "Intervalul trebuie să se încheie după început.";
  }

  if (values.locatie.length > EVENIMENTE_LIMITS.locatie) {
    fieldErrors.locatie = `Locația nu poate depăși ${EVENIMENTE_LIMITS.locatie} de caractere.`;
  }

  if (values.rezumat.length > EVENIMENTE_LIMITS.rezumat) {
    fieldErrors.rezumat = `Rezumatul nu poate depăși ${EVENIMENTE_LIMITS.rezumat} de caractere.`;
  }

  if (isEmptyNoutateHtml(values.descriere)) {
    fieldErrors.descriere = "Descrierea nu poate fi goală.";
  }

  if (values.imagineCoperta && !isAllowedPublicImageUrl(values.imagineCoperta)) {
    fieldErrors.imagineCoperta = "Imaginea nu este o adresă permisă.";
  }

  const data: TablesInsert<"evenimente"> = {
    titlu: values.titlu,
    slug: values.slug,
    data_inceput: values.dataInceput,
    ora_inceput: oraInceput ?? "10:00",
    data_sfarsit: dataSfarsit,
    ora_sfarsit: oraSfarsit,
    locatie: values.locatie || null,
    rezumat: values.rezumat || null,
    descriere: values.descriere,
    imagine_coperta: values.imagineCoperta || null,
    publicat: values.publicat,
  };

  return {
    values,
    fieldErrors,
    hasErrors: Object.keys(fieldErrors).length > 0,
    data,
  };
}

function revalidateEvenimente() {
  revalidatePath(EVENIMENTE_PUBLIC_PATH, "layout");
  revalidatePath(EVENIMENTE_ADMIN_PATH, "layout");
  revalidatePath("/admin");
}

function saveErrorMessage(error: { code?: string; message: string }, slug: string) {
  if (error.code === "23505") {
    return `Există deja un eveniment cu slug-ul „${slug}”.`;
  }
  if (error.code === "23514") {
    return "Intervalul de date/oră nu este valid.";
  }
  return `Nu s-a putut salva: ${error.message}`;
}

export async function createEvenimentEntry(
  _previous: EvenimentFormState,
  formData: FormData,
): Promise<EvenimentFormState> {
  await requireModeratorPanel();

  const parsed = parseEvenimentForm(formData);
  if (parsed.hasErrors) {
    return { fieldErrors: parsed.fieldErrors, values: parsed.values };
  }

  const supabase = await createClient();
  const { error } = await supabase.from("evenimente").insert(parsed.data);

  if (error) {
    return {
      values: parsed.values,
      error: saveErrorMessage(error, parsed.data.slug),
    };
  }

  revalidateEvenimente();
  redirect(`${EVENIMENTE_ADMIN_PATH}?adminToast=eveniment-created`);
}

export async function updateEvenimentEntry(
  id: number,
  _previous: EvenimentFormState,
  formData: FormData,
): Promise<EvenimentFormState> {
  await requireModeratorPanel();

  const parsed = parseEvenimentForm(formData);
  if (parsed.hasErrors) {
    return { fieldErrors: parsed.fieldErrors, values: parsed.values };
  }

  const supabase = await createClient();
  const { error, data } = await supabase
    .from("evenimente")
    .update(parsed.data)
    .eq("id", id)
    .select("id, slug");

  if (error) {
    return {
      values: parsed.values,
      error: saveErrorMessage(error, parsed.data.slug),
    };
  }

  if (!data || data.length === 0) {
    return {
      values: parsed.values,
      error: "Evenimentul nu a fost găsit sau nu ai drepturi să îl modifici.",
    };
  }

  revalidateEvenimente();
  revalidatePath(`${EVENIMENTE_PUBLIC_PATH}/${data[0].slug}`, "page");
  redirect(`${EVENIMENTE_ADMIN_PATH}?adminToast=eveniment-saved`);
}

export async function setEvenimentPublicat(
  id: number,
  publicat: boolean,
): Promise<{ error?: string }> {
  await requireModeratorPanel();

  if (!Number.isInteger(id) || id <= 0) {
    return { error: "Id invalid." };
  }

  const supabase = await createClient();
  const { error, data } = await supabase
    .from("evenimente")
    .update({ publicat })
    .eq("id", id)
    .select("id, slug");

  if (error) {
    return { error: `Nu s-a putut actualiza: ${error.message}` };
  }

  if (!data || data.length === 0) {
    return { error: "Evenimentul nu a fost găsit sau nu ai drepturi să îl modifici." };
  }

  revalidateEvenimente();
  if (publicat) {
    revalidatePath(`${EVENIMENTE_PUBLIC_PATH}/${data[0].slug}`, "page");
  }

  return {};
}

export async function deleteEvenimentEntry(formData: FormData) {
  await requireModeratorPanel();

  const id = Number(formData.get("id"));
  if (!Number.isInteger(id) || id <= 0) {
    throw new Error("Id invalid.");
  }

  const supabase = await createClient();
  const { error } = await supabase.from("evenimente").delete().eq("id", id);

  if (error) {
    throw new Error(`Nu s-a putut șterge: ${error.message}`);
  }

  revalidateEvenimente();
  redirect(`${EVENIMENTE_ADMIN_PATH}?adminToast=eveniment-deleted`);
}
