"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireModeratorPanel } from "@/lib/admin/auth";
import { ISTORIE_ADMIN_PATH, ISTORIE_LIMITS, ISTORIE_PUBLIC_PATH } from "@/lib/istorie";
import { isAllowedPublicImageUrl } from "@/lib/storage-images";
import { isEmptyNoutateHtml, sanitizeNoutateHtml } from "@/lib/noutati-html";
import { createClient } from "@/lib/supabase/server";

export type IstorieFormState =
  | {
      error?: string;
      fieldErrors?: Partial<Record<"an" | "anSfarsit" | "descriere" | "galerie", string>>;
      values?: {
        an: string;
        anSfarsit: string;
        descriere: string;
        galerie: string[];
      };
    }
  | undefined;

const AN_MIN = 1900;
const AN_MAX = 2100;

function parseIstorieForm(formData: FormData) {
  const values = {
    an: String(formData.get("an") ?? "").trim(),
    anSfarsit: String(formData.get("anSfarsit") ?? "").trim(),
    descriere: sanitizeNoutateHtml(String(formData.get("descriere") ?? "")),
    galerie: formData.getAll("galerie").map(String).filter(Boolean),
  };
  const fieldErrors: NonNullable<IstorieFormState>["fieldErrors"] = {};

  const an = Number(values.an);
  if (!values.an || !Number.isInteger(an) || an < AN_MIN || an > AN_MAX) {
    fieldErrors.an = `Anul trebuie să fie un număr întreg între ${AN_MIN} și ${AN_MAX}.`;
  }

  let anSfarsit: number | null = null;
  if (values.anSfarsit) {
    anSfarsit = Number(values.anSfarsit);
    if (!Number.isInteger(anSfarsit) || anSfarsit > AN_MAX) {
      fieldErrors.anSfarsit = `Anul de sfârșit trebuie să fie un număr întreg până în ${AN_MAX}.`;
    } else if (!fieldErrors.an && anSfarsit <= an) {
      fieldErrors.anSfarsit = "Anul de sfârșit trebuie să fie după anul de început.";
    }
  }

  if (isEmptyNoutateHtml(values.descriere)) {
    fieldErrors.descriere = "Descrierea nu poate fi goală.";
  }

  const galerie = [...new Set(values.galerie)];
  if (galerie.length > ISTORIE_LIMITS.galerie) {
    fieldErrors.galerie = `Galeria poate avea cel mult ${ISTORIE_LIMITS.galerie} imagini.`;
  } else if (!galerie.every((url) => isAllowedPublicImageUrl(url))) {
    fieldErrors.galerie = "Galeria conține o adresă de imagine nepermisă.";
  }

  return {
    values,
    fieldErrors,
    hasErrors: Object.keys(fieldErrors).length > 0,
    data: {
      an,
      an_sfarsit: anSfarsit,
      descriere: values.descriere,
      galerie,
    },
  };
}

function revalidateIstorie() {
  // Aliniat cu noutăți/evenimente: `layout` + `page` — altfel ISR (revalidate=3600) poate rămâne vechi pe producție.
  revalidatePath(ISTORIE_PUBLIC_PATH, "layout");
  revalidatePath(ISTORIE_PUBLIC_PATH, "page");
  revalidatePath(ISTORIE_ADMIN_PATH, "layout");
  revalidatePath("/admin");
}

function isUniqueViolation(error: { code?: string }) {
  return error.code === "23505";
}

export async function createIstorieEntry(
  _previous: IstorieFormState,
  formData: FormData,
): Promise<IstorieFormState> {
  await requireModeratorPanel();

  const parsed = parseIstorieForm(formData);
  if (parsed.hasErrors) {
    return { fieldErrors: parsed.fieldErrors, values: parsed.values };
  }

  const supabase = await createClient();
  const { error } = await supabase.from("istorie_club").insert(parsed.data);

  if (error) {
    return {
      values: parsed.values,
      error: isUniqueViolation(error)
        ? `Există deja o intrare pentru anul ${parsed.data.an}.`
        : `Nu s-a putut salva: ${error.message}`,
    };
  }

  revalidateIstorie();
  redirect(`${ISTORIE_ADMIN_PATH}?adminToast=istorie-created`);
}

export async function updateIstorieEntry(
  id: number,
  _previous: IstorieFormState,
  formData: FormData,
): Promise<IstorieFormState> {
  await requireModeratorPanel();

  const parsed = parseIstorieForm(formData);
  if (parsed.hasErrors) {
    return { fieldErrors: parsed.fieldErrors, values: parsed.values };
  }

  const supabase = await createClient();
  const { error, data } = await supabase
    .from("istorie_club")
    .update(parsed.data)
    .eq("id", id)
    .select("id");

  if (error) {
    return {
      values: parsed.values,
      error: isUniqueViolation(error)
        ? `Există deja o intrare pentru anul ${parsed.data.an}.`
        : `Nu s-a putut salva: ${error.message}`,
    };
  }

  if (!data || data.length === 0) {
    return {
      values: parsed.values,
      error: "Intrarea nu a fost găsită sau nu ai drepturi să o modifici.",
    };
  }

  revalidateIstorie();
  redirect(`${ISTORIE_ADMIN_PATH}?adminToast=istorie-saved`);
}

export async function deleteIstorieEntry(formData: FormData) {
  await requireModeratorPanel();

  const id = Number(formData.get("id"));
  if (!Number.isInteger(id) || id <= 0) {
    throw new Error("Id invalid.");
  }

  const supabase = await createClient();
  const { error } = await supabase.from("istorie_club").delete().eq("id", id);

  if (error) {
    throw new Error(`Nu s-a putut șterge: ${error.message}`);
  }

  revalidateIstorie();
  redirect(`${ISTORIE_ADMIN_PATH}?adminToast=istorie-deleted`);
}
