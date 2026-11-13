import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "jsr:@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
};

type Action = "invite" | "resend_invite" | "recovery" | "delete_member";

const PRIMARY_ADMIN_EMAIL = "speocristal@gmail.com";

function isPrimaryAdminEmail(email: string) {
  return email.trim().toLowerCase() === PRIMARY_ADMIN_EMAIL;
}

type ApiBody = {
  ok?: boolean;
  error?: string;
  message?: string;
  /** Link de activare — doar pentru admin, când emailul Auth nu s-a trimis automat. */
  inviteLink?: string;
};

function respond(body: ApiBody, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}

const DEFAULT_SITE_ORIGIN = "https://speocristal.ro";

function siteOrigin() {
  const raw = Deno.env.get("SITE_URL") ?? Deno.env.get("NEXT_PUBLIC_SITE_URL");
  if (!raw?.trim()) {
    return DEFAULT_SITE_ORIGIN;
  }

  const withScheme = raw.trim().startsWith("http") ? raw.trim() : `https://${raw.trim()}`;

  try {
    return new URL(withScheme).origin;
  } catch {
    return DEFAULT_SITE_ORIGIN;
  }
}

function inviteCallbackUrl() {
  return `${siteOrigin()}/admin/auth/confirm?type=invite`;
}

function recoveryCallbackUrl() {
  return `${siteOrigin()}/admin/auth/confirm?type=recovery`;
}

/** Email invitație prin Supabase Auth (fără Resend). */
async function sendSupabaseInviteEmail(
  supabaseUrl: string,
  serviceKey: string,
  email: string,
  redirectTo: string,
) {
  const res = await fetch(`${supabaseUrl}/auth/v1/invite`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      apikey: serviceKey,
      Authorization: `Bearer ${serviceKey}`,
    },
    body: JSON.stringify({ email, redirect_to: redirectTo }),
  });

  if (res.ok) {
    return { ok: true as const };
  }

  const detail = (await res.text()).slice(0, 300);
  return { ok: false as const, detail: detail || res.statusText };
}

async function sendSupabaseRecoveryEmail(
  supabaseUrl: string,
  serviceKey: string,
  email: string,
  redirectTo: string,
) {
  const res = await fetch(`${supabaseUrl}/auth/v1/recover`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      apikey: serviceKey,
      Authorization: `Bearer ${serviceKey}`,
    },
    body: JSON.stringify({ email, redirect_to: redirectTo }),
  });

  if (res.ok) {
    return { ok: true as const };
  }

  const detail = (await res.text()).slice(0, 300);
  return { ok: false as const, detail: detail || res.statusText };
}

async function upsertMembruInvited(
  service: ReturnType<typeof createClient>,
  input: {
    email: string;
    userId: string;
    adminUserId: string;
    existingId?: string;
  },
) {
  const now = new Date().toISOString();

  if (input.existingId) {
    return service
      .from("membri")
      .update({
        user_id: input.userId,
        status: "invited",
        aprobat_de: input.adminUserId,
        aprobat_la: null,
        respins_la: null,
        cerut_la: now,
      })
      .eq("id", input.existingId);
  }

  return service.from("membri").insert({
    email: input.email,
    user_id: input.userId,
    status: "invited",
    cerut_la: now,
    aprobat_de: input.adminUserId,
  });
}

/** Cont creat manual în Auth fără rând în public.membri. */
async function findAuthUserByEmail(
  service: ReturnType<typeof createClient>,
  email: string,
) {
  for (let page = 1; page <= 10; page += 1) {
    const { data, error } = await service.auth.admin.listUsers({
      page,
      perPage: 200,
    });
    if (error || !data?.users?.length) {
      return null;
    }
    const match = data.users.find((u) => u.email?.toLowerCase() === email);
    if (match) {
      return match;
    }
    if (data.users.length < 200) {
      return null;
    }
  }
  return null;
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  if (req.method !== "POST") {
    return respond({ ok: false, error: "Method not allowed" }, 405);
  }

  const supabaseUrl = Deno.env.get("SUPABASE_URL");
  const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  const anonKey = Deno.env.get("SUPABASE_ANON_KEY");

  if (!supabaseUrl || !serviceKey || !anonKey) {
    return respond({ ok: false, error: "Supabase env missing în Edge Function." }, 500);
  }

  const authHeader = req.headers.get("Authorization");
  if (!authHeader?.startsWith("Bearer ")) {
    return respond({ ok: false, error: "Unauthorized" }, 401);
  }

  const userClient = createClient(supabaseUrl, anonKey, {
    global: { headers: { Authorization: authHeader } },
    auth: { persistSession: false },
  });

  const { data: userData, error: userError } = await userClient.auth.getUser();
  if (userError || !userData.user?.email) {
    return respond({ ok: false, error: "Unauthorized" }, 401);
  }

  const adminEmail = userData.user.email.toLowerCase();
  const service = createClient(supabaseUrl, serviceKey, {
    auth: { persistSession: false },
  });

  const { data: adminRow } = await service
    .from("admins")
    .select("role")
    .eq("email", adminEmail)
    .maybeSingle();

  if (!adminRow) {
    return respond({ ok: false, error: "Unauthorized" }, 403);
  }

  let body: { action?: Action; email?: string };
  try {
    body = await req.json();
  } catch {
    return respond({ ok: false, error: "Invalid JSON" }, 400);
  }

  const action = body.action;
  const email = String(body.email ?? "")
    .trim()
    .toLowerCase();

  if (!action || !email) {
    return respond({ ok: false, error: "Missing action or email" }, 400);
  }

  if (
    (action === "invite" ||
      action === "resend_invite" ||
      action === "delete_member") &&
    adminRow.role !== "admin"
  ) {
    const message =
      action === "delete_member"
        ? "Doar administratorii pot șterge membri."
        : "Doar administratorii pot invita membri.";
    return respond({ ok: false, error: message }, 403);
  }

  const adminUserId = userData.user.id;
  const inviteRedirect = inviteCallbackUrl();
  const recoveryRedirect = recoveryCallbackUrl();

  if (action === "delete_member") {
    if (email === adminEmail) {
      return respond({ ok: false, error: "Nu îți poți șterge propriul cont." }, 403);
    }
    if (isPrimaryAdminEmail(email)) {
      return respond({ ok: false, error: "Nu poți șterge acest cont." }, 403);
    }

    const { data: membru } = await service
      .from("membri")
      .select("id, user_id")
      .eq("email", email)
      .maybeSingle();

    let userId = membru?.user_id ?? null;

    if (!userId) {
      const { data: listData } = await service.auth.admin.listUsers({
        page: 1,
        perPage: 1000,
      });
      const authUser = listData.users.find(
        (u) => u.email?.toLowerCase() === email,
      );
      userId = authUser?.id ?? null;
    }

    if (userId) {
      const { error: deleteAuthError } = await service.auth.admin.deleteUser(
        userId,
      );
      if (deleteAuthError) {
        return respond({
          ok: false,
          error:
            deleteAuthError.message ??
            "Nu am putut șterge contul Auth pentru acest email.",
        });
      }
    }

    if (membru?.id) {
      const { error: deleteRowError } = await service
        .from("membri")
        .delete()
        .eq("id", membru.id);

      if (deleteRowError) {
        return respond({
          ok: false,
          error: "Contul Auth a fost șters, dar profilul membru nu.",
        });
      }
    }

    if (!membru?.id && !userId) {
      return respond({ ok: false, error: "Nu există cerere sau cont pentru acest email." });
    }

    return respond({
      ok: true,
      message: `Cererea pentru ${email} a fost ștearsă. Poți trimite o invitație nouă.`,
    });
  }

  if (action === "recovery") {
    const sent = await sendSupabaseRecoveryEmail(
      supabaseUrl,
      serviceKey,
      email,
      recoveryRedirect,
    );

    if (!sent.ok) {
      return respond({
        ok: false,
        error: `Nu s-a putut trimite emailul Auth: ${sent.detail}. Verifică Authentication → Emails / SMTP în Supabase.`,
      });
    }

    return respond({
      ok: true,
      message: `Email de resetare trimis la ${email} (Supabase Auth).`,
    });
  }

  const { data: existingAdmin } = await service
    .from("admins")
    .select("email")
    .eq("email", email)
    .maybeSingle();

  if (existingAdmin) {
    return respond({ ok: false, error: "Acest email aparține unui cont de administrare." });
  }

  const { data: existing } = await service
    .from("membri")
    .select("id, status")
    .eq("email", email)
    .maybeSingle();

  if (existing?.status === "approved") {
    return respond({ ok: false, error: "Există deja un membru activ cu acest email." });
  }

  // Invitație nouă: user Auth inexistent → inviteUserByEmail; altfel → generateLink + public.membri
  let skipToGenerateLink = false;

  if (action === "invite" && !existing) {
    const authOnly = await findAuthUserByEmail(service, email);
    if (authOnly) {
      skipToGenerateLink = true;
    } else {
      const { data: inviteData, error: inviteError } =
        await service.auth.admin.inviteUserByEmail(email, { redirectTo: inviteRedirect });

      const alreadyRegistered =
        inviteError?.message?.toLowerCase().includes("already") ?? false;

      if (!inviteError && inviteData.user?.id) {
        const { error: insertError } = await upsertMembruInvited(service, {
          email,
          userId: inviteData.user.id,
          adminUserId,
        });

        if (insertError) {
          return respond({
            ok: false,
            error: "Invitația Auth a fost creată, dar profilul membru nu s-a salvat.",
          });
        }

        return respond({
          ok: true,
          message: `Invitație trimisă la ${email} (email Supabase Auth).`,
        });
      }

      if (alreadyRegistered) {
        skipToGenerateLink = true;
      } else if (inviteError) {
        return respond({
          ok: false,
          error:
            inviteError.message ??
            "Nu am putut crea invitația. Verifică Authentication → Emails în Supabase.",
        });
      }
    }
  }

  if (action === "invite" && existing && !skipToGenerateLink) {
    skipToGenerateLink = true;
  }

  if (action === "resend_invite") {
    skipToGenerateLink = true;
  }

  if (!skipToGenerateLink && action !== "resend_invite") {
    return respond({ ok: false, error: "Acțiune invalidă." }, 400);
  }

  // Retrimite sau re-invitare: link + email Auth dacă merge, altfel link pentru copiere
  const { data: linkData, error: linkError } = await service.auth.admin.generateLink({
    type: "invite",
    email,
    options: { redirectTo: inviteRedirect },
  });

  if (linkError || !linkData.user?.id || !linkData.properties?.action_link) {
    return respond({
      ok: false,
      error: linkError?.message ?? "Nu am putut genera linkul de invitație.",
    });
  }

  const { error: upsertError } = await upsertMembruInvited(service, {
    email,
    userId: linkData.user.id,
    adminUserId,
    existingId: existing?.id,
  });

  if (upsertError) {
    return respond({ ok: false, error: "Profilul membru nu s-a salvat." });
  }

  const authMail = await sendSupabaseInviteEmail(
    supabaseUrl,
    serviceKey,
    email,
    inviteRedirect,
  );

  if (authMail.ok) {
    const verb = action === "resend_invite" ? "retrimisă" : "trimisă";
    return respond({
      ok: true,
      message: `Invitație ${verb} la ${email} (email Supabase Auth).`,
    });
  }

  return respond({
    ok: true,
    message:
      "Emailul automat nu s-a putut trimite (user deja în Auth). Copiază linkul de mai jos și trimite-l manual (WhatsApp, etc.).",
    inviteLink: linkData.properties.action_link,
  });
});
