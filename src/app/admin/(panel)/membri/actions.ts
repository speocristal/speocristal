"use server";

import { revalidatePath } from "next/cache";
import { FunctionsHttpError } from "@supabase/supabase-js";
import {
  requireAdmin,
  requireAdministrator,
  requireModeratorPanel,
} from "@/lib/admin/auth";
import { isPrimaryAdminEmail } from "@/lib/admin/primary-admin-email";
import { createClient } from "@/lib/supabase/server";

export type MembriActionState =
  | {
      error?: string;
      success?: string;
      inviteLink?: string;
      /** Rol confirmat de server — UI imediat, înainte de refresh. */
      appliedRol?: string;
    }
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
  if (action === "invite" || action === "resend_invite" || action === "delete_member") {
    await requireAdministrator();
  } else {
    await requireModeratorPanel();
  }

  const supabase = await createClient();
  const { data, error } = await supabase.functions.invoke("member-auth-admin", {
    body: { action, email },
  });

  const payload = await readInvokePayload(data, error);

  if (payload?.ok && payload.message) {
    revalidatePath("/admin/membri", "layout");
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

const ROL_ERRORS: Record<string, string> = {
  "Acces interzis.": "Nu ai drepturi de administrator.",
  "Email invalid.": "Email invalid.",
  "Rol invalid.": "Rol invalid.",
  "Membrul nu există în registru.": "Membrul nu există în registru.",
  "Nu poți retrage ultimul administrator al panoului.":
    "Nu poți retrage ultimul administrator al panoului.",
  "Doar administratorii pot seta acest rol.":
    "Doar administratorii pot seta acest rol.",
  "Nu poți modifica rolul acestui cont.":
    "Nu poți modifica rolul acestui cont.",
  "Nu îți poți modifica propriul rol.": "Nu îți poți modifica propriul rol.",
};

export async function updateMembruRol(
  _prev: MembriActionState,
  formData: FormData,
): Promise<MembriActionState> {
  const session = await requireModeratorPanel();

  const email = String(formData.get("email") ?? "")
    .trim()
    .toLowerCase();
  const rol = String(formData.get("rol") ?? "").trim();

  if (!email) {
    return { error: "Email lipsă." };
  }

  const allowed = new Set([
    "membru_club",
    "editor",
    "moderator",
    "administrator",
    "suspendat",
  ]);
  if (!allowed.has(rol)) {
    return { error: "Rol invalid." };
  }

  if (
    (rol === "administrator" || rol === "moderator") &&
    !session.isAdministrator
  ) {
    return { error: "Doar administratorii pot seta acest rol." };
  }

  if (email === session.email.toLowerCase()) {
    return { error: "Nu îți poți modifica propriul rol." };
  }

  if (isPrimaryAdminEmail(email)) {
    return { error: "Nu poți modifica rolul acestui cont." };
  }

  const supabase = await createClient();
  const { error } = await supabase.rpc("membru_set_rol", {
    p_email: email,
    p_rol: rol,
  });

  if (error) {
    const msg = error.message ?? "";
    for (const [key, label] of Object.entries(ROL_ERRORS)) {
      if (msg.includes(key)) {
        return { error: label };
      }
    }
    return { error: msg || "Nu s-a putut actualiza rolul." };
  }

  revalidatePath("/admin/membri");
  return { success: "Rol actualizat.", appliedRol: rol };
}

export async function deleteMembruCerere(
  _prev: MembriActionState,
  formData: FormData,
): Promise<MembriActionState> {
  const session = await requireAdministrator();

  const email = String(formData.get("email") ?? "")
    .trim()
    .toLowerCase();
  if (!email) {
    return { error: "Email lipsă." };
  }
  if (email === session.email.toLowerCase()) {
    return { error: "Nu îți poți șterge propriul cont." };
  }
  if (isPrimaryAdminEmail(email)) {
    return { error: "Nu poți șterge acest cont." };
  }
  return invokeMemberAuth("delete_member", email);
}
