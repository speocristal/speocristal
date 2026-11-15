"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireAdministrator } from "@/lib/admin/auth";
import {
  AVIZE_ADMIN_PATH,
  AVIZE_AN_MAX,
  AVIZE_AN_MIN,
  avizeListHref,
  parseAvizAnParam,
} from "@/lib/avize";
import { createClient } from "@/lib/supabase/server";

export type AvizFormState =
  | {
      error?: string;
      fieldErrors?: Partial<
        Record<
          | "ordine"
          | "denumireCavitate"
          | "nrInventar"
          | "ariaNaturala"
          | "nrIntrari"
          | "nrPers"
          | "intrariRamase",
          string
        >
      >;
      values?: {
        ordine: string;
        denumireCavitate: string;
        nrInventar: string;
        ariaNaturala: string;
        nrIntrari: string;
        nrPers: string;
        intrariRamase: string;
      };
    }
  | undefined;

export type AvizAnFormState =
  | {
      error?: string;
      fieldErrors?: Partial<Record<"an", string>>;
    }
  | undefined;

function parseAvizForm(formData: FormData) {
  const anRaw = String(formData.get("an") ?? "").trim();
  const an = parseAvizAnParam(anRaw);
  if (an == null) {
    return {
      values: undefined,
      fieldErrors: undefined,
      hasErrors: true,
      data: null,
      formError: "Anul avizului lipsește sau nu este valid.",
    } as const;
  }

  const values = {
    ordine: String(formData.get("ordine") ?? "").trim(),
    denumireCavitate: String(formData.get("denumireCavitate") ?? "").trim(),
    nrInventar: String(formData.get("nrInventar") ?? "").trim(),
    ariaNaturala: String(formData.get("ariaNaturala") ?? "").trim(),
    nrIntrari: String(formData.get("nrIntrari") ?? "").trim(),
    nrPers: String(formData.get("nrPers") ?? "").trim(),
    intrariRamase: String(formData.get("intrariRamase") ?? "").trim(),
  };

  const fieldErrors: NonNullable<AvizFormState>["fieldErrors"] = {};

  const ordine = values.ordine ? Number(values.ordine) : 0;
  if (values.ordine && (!Number.isInteger(ordine) || ordine < 0)) {
    fieldErrors.ordine = "Ordinea trebuie să fie un număr întreg ≥ 0.";
  }

  if (!values.denumireCavitate) {
    fieldErrors.denumireCavitate = "Denumirea cavității este obligatorie.";
  }

  if (!values.nrInventar) {
    fieldErrors.nrInventar = "Numărul de inventar este obligatoriu.";
  }

  if (!values.ariaNaturala) {
    fieldErrors.ariaNaturala = "Aria naturală protejată este obligatorie.";
  }

  const nrIntrari = Number(values.nrIntrari);
  if (!values.nrIntrari || !Number.isInteger(nrIntrari) || nrIntrari < 0) {
    fieldErrors.nrIntrari = "Numărul de intrări trebuie să fie un întreg ≥ 0.";
  }

  const nrPers = Number(values.nrPers);
  if (!values.nrPers || !Number.isInteger(nrPers) || nrPers < 1) {
    fieldErrors.nrPers = "Numărul de persoane trebuie să fie un întreg ≥ 1.";
  }

  let intrariRamase = values.intrariRamase ? Number(values.intrariRamase) : nrIntrari;
  if (!values.intrariRamase && !fieldErrors.nrIntrari) {
    intrariRamase = nrIntrari;
  } else if (
    values.intrariRamase &&
    (!Number.isInteger(intrariRamase) || intrariRamase < 0)
  ) {
    fieldErrors.intrariRamase = "Intrările rămase trebuie să fie un întreg ≥ 0.";
  }

  if (
    !fieldErrors.nrIntrari &&
    !fieldErrors.intrariRamase &&
    intrariRamase > nrIntrari
  ) {
    fieldErrors.intrariRamase = "Intrările rămase nu pot depăși numărul de intrări.";
  }

  return {
    values,
    fieldErrors,
    hasErrors: Object.keys(fieldErrors).length > 0,
    formError: undefined as string | undefined,
    data: {
      an,
      ordine: Number.isInteger(ordine) ? ordine : 0,
      denumire_cavitate: values.denumireCavitate,
      nr_inventar: values.nrInventar,
      aria_naturala_protejata: values.ariaNaturala,
      nr_intrari: nrIntrari,
      nr_pers: nrPers,
      intrari_ramase: intrariRamase,
    },
  };
}

function revalidateAvize() {
  revalidatePath(AVIZE_ADMIN_PATH, "layout");
  revalidatePath(AVIZE_ADMIN_PATH, "page");
  revalidatePath(AVIZE_ADMIN_PATH);
  revalidatePath("/admin");
}

export async function createAvizAn(
  _previous: AvizAnFormState,
  formData: FormData,
): Promise<AvizAnFormState> {
  await requireAdministrator();

  const an = parseAvizAnParam(String(formData.get("an") ?? ""));
  const fieldErrors: NonNullable<AvizAnFormState>["fieldErrors"] = {};

  if (an == null) {
    fieldErrors.an = `Anul trebuie să fie între ${AVIZE_AN_MIN} și ${AVIZE_AN_MAX}.`;
    return { fieldErrors };
  }

  const supabase = await createClient();
  const { error } = await supabase.from("avize_ani").insert({ an });

  if (error) {
    if (error.code === "23505") {
      return { fieldErrors: { an: `Există deja tab-ul pentru anul ${an}.` } };
    }
    return { error: `Nu s-a putut adăuga: ${error.message}` };
  }

  revalidateAvize();
  redirect(`${avizeListHref(an)}&adminToast=aviz-an-created`);
}

export async function createAvizCavitate(
  _previous: AvizFormState,
  formData: FormData,
): Promise<AvizFormState> {
  await requireAdministrator();

  const parsed = parseAvizForm(formData);
  if (parsed.formError) {
    return { error: parsed.formError, values: parsed.values };
  }
  if (parsed.hasErrors) {
    return { fieldErrors: parsed.fieldErrors, values: parsed.values };
  }
  if (!parsed.data) {
    return { error: "Date invalide." };
  }

  const supabase = await createClient();
  const { error } = await supabase.from("avize_cavitati").insert(parsed.data);

  if (error) {
    return {
      values: parsed.values,
      error: `Nu s-a putut salva: ${error.message}`,
    };
  }

  revalidateAvize();
  redirect(`${avizeListHref(parsed.data.an)}&adminToast=aviz-created`);
}

export async function updateAvizCavitate(
  id: number,
  _previous: AvizFormState,
  formData: FormData,
): Promise<AvizFormState> {
  await requireAdministrator();

  const parsed = parseAvizForm(formData);
  if (parsed.formError) {
    return { error: parsed.formError, values: parsed.values };
  }
  if (parsed.hasErrors) {
    return { fieldErrors: parsed.fieldErrors, values: parsed.values };
  }
  if (!parsed.data) {
    return { error: "Date invalide." };
  }

  const { an, ...updateData } = parsed.data;

  const supabase = await createClient();
  const { error, data } = await supabase
    .from("avize_cavitati")
    .update(updateData)
    .eq("id", id)
    .select("id, an");

  if (error) {
    return {
      values: parsed.values,
      error: `Nu s-a putut salva: ${error.message}`,
    };
  }

  if (!data || data.length === 0) {
    return {
      values: parsed.values,
      error: "Intrarea nu a fost găsită sau nu ai drepturi să o modifici.",
    };
  }

  revalidateAvize();
  redirect(`${AVIZE_ADMIN_PATH}/${id}?adminToast=aviz-saved`);
}

export async function deleteAvizCavitate(formData: FormData) {
  await requireAdministrator();

  const id = Number(formData.get("id"));
  const an = parseAvizAnParam(String(formData.get("an") ?? ""));
  if (!Number.isInteger(id) || id <= 0) {
    throw new Error("Id invalid.");
  }

  const supabase = await createClient();
  const { error } = await supabase.from("avize_cavitati").delete().eq("id", id);

  if (error) {
    throw new Error(`Nu s-a putut șterge: ${error.message}`);
  }

  revalidateAvize();
  const back = an != null ? avizeListHref(an) : AVIZE_ADMIN_PATH;
  redirect(`${back}${back.includes("?") ? "&" : "?"}adminToast=aviz-deleted`);
}