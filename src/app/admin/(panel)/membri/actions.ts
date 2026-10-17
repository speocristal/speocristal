"use server";

import { revalidatePath } from "next/cache";
import { FunctionsHttpError } from "@supabase/supabase-js";
import { requireAdministrator } from "@/lib/admin/auth";
import { createClient } from "@/lib/supabase/server";

export type MembriActionState =
  | { error?: string; success?: string; inviteLink?: string }
  | undefined;

type MemberAuthPayload = {
  ok?: boolean;
  error?: string;
  message?: string;
  inviteLink?: string;
};

async function readInvokePayload(
  data: unknown,
  error: unknown,
): Promise<MemberAuthPayload | null> {
  if (data && typeof data === "object") {
    return data as MemberAuthPayload;
  }

  if (error instanceof FunctionsHttpError) {
    try {
      const body = await error.context.json();
      if (body && typeof body === "object") {
        return body as MemberAuthPayload;
      }
    } catch {
      /* ignore */
    }
  }

  return null;
}

async function invokeMemberAuth(
  action: "invite" | "resend_invite" | "recovery" | "delete_member",
  email: string,
): Promise<MembriActionState> {
  await requireAdministrator();

  const supabase = await createClient();
  const { data, error } = await supabase.functions.invoke("member-auth-admin", {
    body: { action, email },
  });

  const payload = await readInvokePayload(data, error);

  if (payload?.ok && payload.message) {
    revalidatePath("/admin/membri");
    return {
      success: payload.message,
      inviteLink: payload.inviteLink,
    };
  }

  if (payload?.error) {
    return { error: payload.error };
  }

  if (error) {
    return {
      error:
        error.message ||
        "Nu am putut contacta serviciul de invitații (member-auth-admin).",
    };
  }

  revalidatePath("/admin/membri");
  return { success: "Operațiune reușită." };
}

export async function inviteMembru(
  _prev: MembriActionState,
  formData: FormData,
): Promise<MembriActionState> {
  const email = String(formData.get("email") ?? "")
    .trim()
    .toLowerCase();
  if (!email) {
    return { error: "Introdu emailul." };
  }
  return invokeMemberAuth("invite", email);
}

export async function resendMembruInvite(
  _prev: MembriActionState,
  formData: FormData,
): Promise<MembriActionState> {
  const email = String(formData.get("email") ?? "")
    .trim()
    .toLowerCase();
  if (!email) {
    return { error: "Email lipsă." };
  }
  return invokeMemberAuth("resend_invite", email);
}

export async function sendMembruPasswordReset(
  _prev: MembriActionState,
  formData: FormData,
): Promise<MembriActionState> {
  const email = String(formData.get("email") ?? "")
    .trim()
    .toLowerCase();
  if (!email) {
    return { error: "Email lipsă." };
  }
  return invokeMemberAuth("recovery", email);
}

export async function deleteMembruCerere(
  _prev: MembriActionState,
  formData: FormData,
): Promise<MembriActionState> {
  const email = String(formData.get("email") ?? "")
    .trim()
    .toLowerCase();
  if (!email) {
    return { error: "Email lipsă." };
  }
  return invokeMemberAuth("delete_member", email);
}
