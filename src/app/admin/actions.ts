"use server";

import { redirect } from "next/navigation";
import { ADMIN_LOGIN_PATH, getAdminSession } from "@/lib/admin/auth";
import { getMemberByEmail } from "@/lib/member/auth";
import { redirectAfterAuth } from "@/lib/member/post-auth-redirect";
import { MIN_PASSWORD_LENGTH } from "@/lib/member/password";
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
