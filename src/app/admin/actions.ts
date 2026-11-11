"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { ADMIN_LOGIN_PATH, getAdminSession } from "@/lib/admin/auth";
import {
  ADMIN_PROFILE_PATH,
  MEMBER_DIRECTORY_PATH,
  MEMBER_HOME_PATH,
  MEMBER_PROFILE_PATH,
} from "@/lib/member/paths";
import { getMemberByEmail } from "@/lib/member/auth";
import { redirectAfterAuth } from "@/lib/member/post-auth-redirect";
import { MIN_PASSWORD_LENGTH } from "@/lib/member/password";
import { isAllowedPublicImageUrl } from "@/lib/storage-images";
import { createClient } from "@/lib/supabase/server";

export type LoginState = { error?: string } | undefined;

export async function login(
  _previous: LoginState,
  formData: FormData,
): Promise<LoginState> {
  const email = String(formData.get("email") ?? "")
    .trim()
    .toLowerCase();
  const password = String(formData.get("password") ?? "");

  if (!email || !password) {
    return { error: "Completează emailul și parola." };
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });

  if (error) {
    return { error: "Email sau parolă incorecte." };
  }

  await redirectAfterAuth();
}

export async function logout() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect(ADMIN_LOGIN_PATH);
}

export type UpdatePasswordState = { error?: string; success?: boolean } | undefined;

export async function updatePassword(
  _previous: UpdatePasswordState,
  formData: FormData,
): Promise<UpdatePasswordState> {
  const password = String(formData.get("password") ?? "");
  const passwordConfirm = String(formData.get("passwordConfirm") ?? "");

  if (password.length < MIN_PASSWORD_LENGTH) {
    return {
      error: `Parola trebuie să aibă cel puțin ${MIN_PASSWORD_LENGTH} caractere.`,
    };
  }

  if (password !== passwordConfirm) {
    return { error: "Parolele nu coincid." };
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.updateUser({ password });

  if (error) {
    return {
      error: "Nu am putut actualiza parola. Linkul poate fi expirat — cere unul nou.",
    };
  }

  await redirectAfterAuth();
}

export type CompleteMemberAccountState =
  | {
      error?: string;
      fieldErrors?: Partial<
        Record<"prenume" | "nume" | "telefon" | "password" | "passwordConfirm", string>
      >;
    }
  | undefined;

export async function completeMemberAccount(
  _previous: CompleteMemberAccountState,
  formData: FormData,
): Promise<CompleteMemberAccountState> {
  const session = await getAdminSession();
  if (!session) {
    return { error: "Sesiunea a expirat. Deschide din nou linkul din email." };
  }

  const prenume = String(formData.get("prenume") ?? "").trim();
  const nume = String(formData.get("nume") ?? "").trim();
  const telefon = String(formData.get("telefon") ?? "").trim();
  const password = String(formData.get("password") ?? "");
  const passwordConfirm = String(formData.get("passwordConfirm") ?? "");

  const fieldErrors: NonNullable<CompleteMemberAccountState>["fieldErrors"] = {};

  if (prenume.length < 2) {
    fieldErrors.prenume = "Introdu prenumele (minim 2 caractere).";
  } else if (prenume.length > 80) {
    fieldErrors.prenume = "Prenumele este prea lung.";
  }

  if (nume.length < 2) {
    fieldErrors.nume = "Introdu numele (minim 2 caractere).";
  } else if (nume.length > 80) {
    fieldErrors.nume = "Numele este prea lung.";
  }

  const phoneDigits = telefon.replace(/\s+/g, "");
  if (phoneDigits.length < 8) {
    fieldErrors.telefon = "Introdu un număr de telefon valid.";
  } else if (phoneDigits.length > 20) {
    fieldErrors.telefon = "Numărul de telefon este prea lung.";
  }

  if (password.length < MIN_PASSWORD_LENGTH) {
    fieldErrors.password = `Parola trebuie să aibă cel puțin ${MIN_PASSWORD_LENGTH} caractere.`;
  }

  if (password !== passwordConfirm) {
    fieldErrors.passwordConfirm = "Parolele nu coincid.";
  }

  if (Object.keys(fieldErrors).length > 0) {
    return { fieldErrors };
  }

  const email = session.email.toLowerCase();
  const member = await getMemberByEmail(email);

  if (!member || member.status !== "invited") {
    return { error: "Contul nu mai este în faza de activare." };
  }

  const supabase = await createClient();

  const { error: passwordError } = await supabase.auth.updateUser({ password });
  if (passwordError) {
    return { error: "Nu am putut seta parola. Linkul poate fi expirat." };
  }

  const { error: profileError } = await supabase
    .from("membri")
    .update({
      prenume,
      nume,
      telefon: phoneDigits,
      status: "approved",
      aprobat_la: new Date().toISOString(),
    })
    .eq("id", member.id)
    .eq("status", "invited");

  if (profileError) {
    return { error: "Parola a fost setată, dar profilul nu s-a salvat. Contactează un administrator." };
  }

  await redirectAfterAuth();
}

const PROFILE_RPC_ERRORS: Record<string, string> = {
  "Prenume invalid.": "Introdu prenumele (minim 2 caractere).",
  "Nume invalid.": "Introdu numele (minim 2 caractere).",
  "Telefon invalid.": "Introdu un număr de telefon valid.",
  "Profilul nu poate fi actualizat.": "Profilul nu poate fi actualizat acum.",
};

export type UpdateOwnProfileState =
  | {
      error?: string;
      success?: boolean;
      fieldErrors?: Partial<Record<"prenume" | "nume" | "telefon", string>>;
    }
  | undefined;

function readProfileFields(formData: FormData) {
  const prenume = String(formData.get("prenume") ?? "").trim();
  const nume = String(formData.get("nume") ?? "").trim();
  const telefon = String(formData.get("telefon") ?? "").trim();
  return { prenume, nume, telefon };
}

function validateProfileFields(input: ReturnType<typeof readProfileFields>) {
  const fieldErrors: NonNullable<UpdateOwnProfileState>["fieldErrors"] = {};

  if (input.prenume.length < 2) {
    fieldErrors.prenume = "Introdu prenumele (minim 2 caractere).";
  } else if (input.prenume.length > 80) {
    fieldErrors.prenume = "Prenumele este prea lung.";
  }

  if (input.nume.length < 2) {
    fieldErrors.nume = "Introdu numele (minim 2 caractere).";
  } else if (input.nume.length > 80) {
    fieldErrors.nume = "Numele este prea lung.";
  }

  const phoneDigits = input.telefon.replace(/\s+/g, "");
  if (phoneDigits.length < 8) {
    fieldErrors.telefon = "Introdu un număr de telefon valid.";
  } else if (phoneDigits.length > 20) {
    fieldErrors.telefon = "Numărul de telefon este prea lung.";
  }

  return fieldErrors;
}

export async function updateOwnProfile(
  _previous: UpdateOwnProfileState,
  formData: FormData,
): Promise<UpdateOwnProfileState> {
  const session = await getAdminSession();
  if (!session) {
    return { error: "Sesiunea a expirat. Autentifică-te din nou." };
  }

  const input = readProfileFields(formData);
  const fieldErrors = validateProfileFields(input);
  if (Object.keys(fieldErrors).length > 0) {
    return { fieldErrors };
  }

  const member = await getMemberByEmail(session.email);
  if (!session.isAdmin && (!member || member.status !== "approved")) {
    return { error: "Profilul nu poate fi editat." };
  }

  const supabase = await createClient();
  const phoneDigits = input.telefon.replace(/\s+/g, "");
  const { error } = await supabase.rpc("membri_salveaza_profil", {
    p_prenume: input.prenume,
    p_nume: input.nume,
    p_telefon: phoneDigits,
  });

  if (error) {
    const message = error.message?.includes("Prenume")
      ? PROFILE_RPC_ERRORS["Prenume invalid."]
      : error.message?.includes("Nume")
        ? PROFILE_RPC_ERRORS["Nume invalid."]
        : error.message?.includes("Telefon")
          ? PROFILE_RPC_ERRORS["Telefon invalid."]
          : PROFILE_RPC_ERRORS["Profilul nu poate fi actualizat."];
    return { error: message ?? "Nu am putut salva datele." };
  }

  revalidatePath(ADMIN_PROFILE_PATH);
  revalidatePath(MEMBER_PROFILE_PATH);
  revalidatePath(MEMBER_DIRECTORY_PATH);
  revalidatePath("/admin/membri");
  return { success: true };
}

export async function updateOwnAvatar(avatarUrl: string | null): Promise<{ error?: string }> {
  const session = await getAdminSession();
  if (!session) {
    return { error: "Sesiunea a expirat. Autentifică-te din nou." };
  }

  const member = await getMemberByEmail(session.email);
  if (!session.isAdmin && (!member || member.status !== "approved")) {
    return { error: "Profilul nu poate fi editat." };
  }

  const url = avatarUrl?.trim() ?? "";
  if (url && !isAllowedPublicImageUrl(url)) {
    return { error: "Adresa imaginii nu este permisă." };
  }

  const supabase = await createClient();
  const { error } = await supabase.rpc("membri_salveaza_avatar", {
    p_avatar_url: url || null,
  });

  if (error) {
    return { error: "Nu am putut salva imaginea de profil." };
  }

  revalidatePath(ADMIN_PROFILE_PATH);
  revalidatePath(MEMBER_PROFILE_PATH);
  revalidatePath(MEMBER_DIRECTORY_PATH);
  revalidatePath("/admin/membri");
  revalidatePath("/admin");
  revalidatePath(MEMBER_HOME_PATH);
  return {};
}

export type UpdateOwnDescriereState =
  | {
      error?: string;
      success?: boolean;
      fieldErrors?: Partial<Record<"descriere", string>>;
    }
  | undefined;

const DESCRIERE_MAX_LENGTH = 500;

export async function updateOwnDescriere(
  _previous: UpdateOwnDescriereState,
  formData: FormData,
): Promise<UpdateOwnDescriereState> {
  const session = await getAdminSession();
  if (!session) {
    return { error: "Sesiunea a expirat. Autentifică-te din nou." };
  }

  const descriere = String(formData.get("descriere") ?? "").trim();
  const fieldErrors: NonNullable<UpdateOwnDescriereState>["fieldErrors"] = {};

  if (descriere.length > DESCRIERE_MAX_LENGTH) {
    fieldErrors.descriere = `Descrierea poate avea cel mult ${DESCRIERE_MAX_LENGTH} caractere.`;
  }

  if (Object.keys(fieldErrors).length > 0) {
    return { fieldErrors };
  }

  const member = await getMemberByEmail(session.email);
  if (!session.isAdmin && (!member || member.status !== "approved")) {
    return { error: "Profilul nu poate fi editat." };
  }

  const supabase = await createClient();
  const { error } = await supabase.rpc("membri_salveaza_descriere", {
    p_descriere: descriere || null,
  });

  if (error) {
    const message = error.message ?? "";
    if (message.includes("500 caractere")) {
      return {
        fieldErrors: {
          descriere: `Descrierea poate avea cel mult ${DESCRIERE_MAX_LENGTH} caractere.`,
        },
      };
    }
    if (message.includes("Profilul")) {
      return { error: PROFILE_RPC_ERRORS["Profilul nu poate fi actualizat."] };
    }
    if (
      message.includes("membri_salveaza_descriere") ||
      message.includes("Could not find the function") ||
      error.code === "PGRST202"
    ) {
      return {
        error:
          "Salvarea descrierii nu este disponibilă încă pe server. Contactează un administrator.",
      };
    }
    return { error: "Nu am putut salva descrierea." };
  }

  revalidatePath(ADMIN_PROFILE_PATH);
  revalidatePath(MEMBER_PROFILE_PATH);
  revalidatePath(MEMBER_DIRECTORY_PATH);
  revalidatePath("/admin/membri");
  if (member) {
    revalidatePath(`/admin/membri/${member.id}`);
    revalidatePath(`/admin/membru/membri/${member.id}`);
  }
  return { success: true };
}

export type ChangeOwnPasswordState =
  | {
      error?: string;
      success?: boolean;
      fieldErrors?: Partial<Record<"password" | "passwordConfirm", string>>;
    }
  | undefined;

export async function changeOwnPassword(
  _previous: ChangeOwnPasswordState,
  formData: FormData,
): Promise<ChangeOwnPasswordState> {
  const session = await getAdminSession();
  if (!session) {
    return { error: "Sesiunea a expirat. Autentifică-te din nou." };
  }

  const password = String(formData.get("password") ?? "");
  const passwordConfirm = String(formData.get("passwordConfirm") ?? "");
  const fieldErrors: NonNullable<ChangeOwnPasswordState>["fieldErrors"] = {};

  if (password.length < MIN_PASSWORD_LENGTH) {
    fieldErrors.password = `Parola trebuie să aibă cel puțin ${MIN_PASSWORD_LENGTH} caractere.`;
  }

  if (password !== passwordConfirm) {
    fieldErrors.passwordConfirm = "Parolele nu coincid.";
  }

  if (Object.keys(fieldErrors).length > 0) {
    return { fieldErrors };
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.updateUser({ password });

  if (error) {
    return { error: "Nu am putut actualiza parola." };
  }

  revalidatePath(ADMIN_PROFILE_PATH);
  revalidatePath(MEMBER_PROFILE_PATH);
  return { success: true };
}
