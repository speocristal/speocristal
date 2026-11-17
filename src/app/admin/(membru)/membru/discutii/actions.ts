"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { DISCUTII_LIMITS, type DiscutieComentariu } from "@/lib/discutii";
import type { AdminSession } from "@/lib/admin/auth";
import { requireDiscutiiParticipantForAction } from "@/lib/member/discutii-action-auth";
import { DISCUTII_ADMIN_PATH } from "@/lib/discutii";
import { MEMBER_DISCUTII_PATH } from "@/lib/member/paths";
import { createClient } from "@/lib/supabase/server";

function discutiiBasePath(session: AdminSession) {
  return session.isAdmin ? DISCUTII_ADMIN_PATH : MEMBER_DISCUTII_PATH;
}

type TemaField = "titlu" | "descriere";
type ComentariuField = "continut";

export type DiscutieTemaFormState =
  | {
      error?: string;
      fieldErrors?: Partial<Record<TemaField, string>>;
      values?: { titlu: string; descriere: string };
    }
  | undefined;

export type DiscutieComentariuFormState =
  | {
      error?: string;
      fieldErrors?: Partial<Record<ComentariuField, string>>;
      values?: { continut: string };
      comentariu?: DiscutieComentariu;
    }
  | undefined;

function parseTemaForm(formData: FormData) {
  return {
    titlu: String(formData.get("titlu") ?? "").trim(),
    descriere: String(formData.get("descriere") ?? "").trim(),
  };
}

export async function createDiscutieTema(
  _prev: DiscutieTemaFormState,
  formData: FormData,
): Promise<DiscutieTemaFormState> {
  const session = await requireDiscutiiParticipantForAction();
  const values = parseTemaForm(formData);
  const fieldErrors: Partial<Record<TemaField, string>> = {};

  if (!values.titlu) {
    fieldErrors.titlu = "Titlul este obligatoriu.";
  } else if (values.titlu.length > DISCUTII_LIMITS.titlu) {
    fieldErrors.titlu = `Maximum ${DISCUTII_LIMITS.titlu} caractere.`;
  }

  if (values.descriere.length > DISCUTII_LIMITS.descriere) {
    fieldErrors.descriere = `Maximum ${DISCUTII_LIMITS.descriere} caractere.`;
  }

  if (Object.keys(fieldErrors).length > 0) {
    return { fieldErrors, values };
  }

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("discutii_teme")
    .insert({
      titlu: values.titlu,
      descriere: values.descriere,
      creat_de: session.userId,
    })
    .select("id")
    .single();

  if (error || !data) {
    return {
      error: error?.message ?? "Nu s-a putut crea discuția.",
      values,
    };
  }

  const base = discutiiBasePath(session);
  revalidatePath(MEMBER_DISCUTII_PATH);
  revalidatePath(DISCUTII_ADMIN_PATH);
  redirect(`${base}/${data.id}?adminToast=discutie-created`);
}

export async function postDiscutieComentariu(
  temaId: number,
  _prev: DiscutieComentariuFormState,
  formData: FormData,
): Promise<DiscutieComentariuFormState> {
  const session = await requireDiscutiiParticipantForAction();
  const continut = String(formData.get("continut") ?? "").trim();
  const fieldErrors: Partial<Record<ComentariuField, string>> = {};

  if (!continut) {
    fieldErrors.continut = "Scrie un mesaj.";
  } else if (continut.length > DISCUTII_LIMITS.comentariu) {
    fieldErrors.continut = `Maximum ${DISCUTII_LIMITS.comentariu} caractere.`;
  }

  if (!Number.isInteger(temaId) || temaId < 1) {
    return { error: "Discuție invalidă.", values: { continut } };
  }

  if (Object.keys(fieldErrors).length > 0) {
    return { fieldErrors, values: { continut } };
  }

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("discutii_comentarii")
    .insert({
      tema_id: temaId,
      continut,
      creat_de: session.userId,
    })
    .select("*")
    .single();

  if (error || !data) {
    return {
      error: error?.message ?? "Nu s-a putut trimite comentariul.",
      values: { continut },
    };
  }

  revalidatePath(`${MEMBER_DISCUTII_PATH}/${temaId}`);
  revalidatePath(`${DISCUTII_ADMIN_PATH}/${temaId}`);
  revalidatePath(MEMBER_DISCUTII_PATH);
  revalidatePath(DISCUTII_ADMIN_PATH);
  return { comentariu: data, values: { continut: "" } };
}

export async function deleteDiscutieTema(id: number) {
  const session = await requireDiscutiiParticipantForAction();
  if (!Number.isInteger(id) || id < 1) {
    throw new Error("Discuție invalidă.");
  }

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("discutii_teme")
    .delete()
    .eq("id", id)
    .select("id")
    .maybeSingle();

  if (error) {
    throw new Error(`Nu s-a putut șterge discuția: ${error.message}`);
  }
  if (!data) {
    throw new Error("Nu ai dreptul să ștergi această discuție.");
  }

  revalidatePath(MEMBER_DISCUTII_PATH);
  revalidatePath(DISCUTII_ADMIN_PATH);
  redirect(discutiiBasePath(session));
}

export async function deleteDiscutieComentariu(id: number, temaId: number) {
  await requireDiscutiiParticipantForAction();
  if (!Number.isInteger(id) || id < 1 || !Number.isInteger(temaId) || temaId < 1) {
    throw new Error("Mesaj invalid.");
  }

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("discutii_comentarii")
    .delete()
    .eq("id", id)
    .eq("tema_id", temaId)
    .select("id")
    .maybeSingle();

  if (error) {
    throw new Error(`Nu s-a putut șterge mesajul: ${error.message}`);
  }
  if (!data) {
    throw new Error("Nu ai dreptul să ștergi acest mesaj.");
  }

  revalidatePath(`${MEMBER_DISCUTII_PATH}/${temaId}`);
  revalidatePath(`${DISCUTII_ADMIN_PATH}/${temaId}`);
  revalidatePath(MEMBER_DISCUTII_PATH);
  revalidatePath(DISCUTII_ADMIN_PATH);
  return data.id;
}

export async function editDiscutieTema(
  id: number,
  values: { titlu: string; descriere: string },
) {
  await requireDiscutiiParticipantForAction();
  const titlu = values.titlu.trim();
  const descriere = values.descriere.trim();

  if (!Number.isInteger(id) || id < 1) {
    throw new Error("Discuție invalidă.");
  }
  if (!titlu) {
    throw new Error("Titlul este obligatoriu.");
  }
  if (titlu.length > DISCUTII_LIMITS.titlu) {
    throw new Error(`Titlul poate avea maximum ${DISCUTII_LIMITS.titlu} caractere.`);
  }
  if (descriere.length > DISCUTII_LIMITS.descriere) {
    throw new Error(`Mesajul poate avea maximum ${DISCUTII_LIMITS.descriere} caractere.`);
  }

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("discutii_teme")
    .update({ titlu, descriere })
    .eq("id", id)
    .select("*")
    .maybeSingle();

  if (error) {
    throw new Error(`Nu s-a putut edita discuția: ${error.message}`);
  }
  if (!data) {
    throw new Error("Nu ai dreptul să editezi această discuție.");
  }

  revalidatePath(`${MEMBER_DISCUTII_PATH}/${id}`);
  revalidatePath(`${DISCUTII_ADMIN_PATH}/${id}`);
  revalidatePath(MEMBER_DISCUTII_PATH);
  revalidatePath(DISCUTII_ADMIN_PATH);
  return data;
}

export async function editDiscutieComentariu(
  id: number,
  temaId: number,
  continutValue: string,
) {
  await requireDiscutiiParticipantForAction();
  const continut = continutValue.trim();

  if (!Number.isInteger(id) || id < 1 || !Number.isInteger(temaId) || temaId < 1) {
    throw new Error("Mesaj invalid.");
  }
  if (!continut) {
    throw new Error("Mesajul nu poate fi gol.");
  }
  if (continut.length > DISCUTII_LIMITS.comentariu) {
    throw new Error(`Mesajul poate avea maximum ${DISCUTII_LIMITS.comentariu} caractere.`);
  }

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("discutii_comentarii")
    .update({ continut })
    .eq("id", id)
    .eq("tema_id", temaId)
    .select("*")
    .maybeSingle();

  if (error) {
    throw new Error(`Nu s-a putut edita mesajul: ${error.message}`);
  }
  if (!data) {
    throw new Error("Nu ai dreptul să editezi acest mesaj.");
  }

  revalidatePath(`${MEMBER_DISCUTII_PATH}/${temaId}`);
  revalidatePath(`${DISCUTII_ADMIN_PATH}/${temaId}`);
  revalidatePath(MEMBER_DISCUTII_PATH);
  revalidatePath(DISCUTII_ADMIN_PATH);
  return data;
}