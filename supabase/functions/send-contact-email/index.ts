import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "jsr:@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
};

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}

function escapeHtml(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  if (req.method !== "POST") {
    return json({ error: "Method not allowed" }, 405);
  }

  const resendKey = Deno.env.get("RESEND_API_KEY");
  const toEmail = Deno.env.get("CONTACT_TO_EMAIL") ?? "speocristal@gmail.com";
  const fromEmail =
    Deno.env.get("CONTACT_FROM_EMAIL") ?? "Clubul de Speologie Cristal Oradea <onboarding@resend.dev>";

  if (!resendKey) {
    return json({ error: "RESEND_API_KEY is not configured" }, 503);
  }

  let body: { id?: number };
  try {
    body = await req.json();
  } catch {
    return json({ error: "Invalid JSON" }, 400);
  }

  const id = body.id;
  if (typeof id !== "number" || !Number.isInteger(id) || id <= 0) {
    return json({ error: "Missing message id" }, 400);
  }

  const supabaseUrl = Deno.env.get("SUPABASE_URL");
  const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  if (!supabaseUrl || !serviceKey) {
    return json({ error: "Supabase env missing" }, 503);
  }

  const supabase = createClient(supabaseUrl, serviceKey, {
    auth: { persistSession: false },
  });

  const { data: row, error: fetchError } = await supabase
    .from("contact_messages")
    .select("id, nume, email, mesaj, email_sent_at")
    .eq("id", id)
    .maybeSingle();

  if (fetchError || !row) {
    return json({ error: "Message not found" }, 404);
  }

  if (row.email_sent_at) {
    return json({ ok: true, alreadySent: true });
  }

  const subject = `[Contact site] Mesaj de la ${row.nume}`;
  const html = `
    <p><strong>Nume:</strong> ${escapeHtml(row.nume)}</p>
    <p><strong>Email:</strong> ${escapeHtml(row.email)}</p>
    <p><strong>Mesaj:</strong></p>
    <p style="white-space:pre-wrap">${escapeHtml(row.mesaj)}</p>
  `.trim();

  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${resendKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from: fromEmail,
      to: [toEmail],
      reply_to: row.email,
      subject,
      html,
      text: `Nume: ${row.nume}\nEmail: ${row.email}\n\n${row.mesaj}`,
    }),
  });

  if (!res.ok) {
    const detail = await res.text();
    await supabase
      .from("contact_messages")
      .update({ email_error: detail.slice(0, 500) })
      .eq("id", id);
    return json({ error: "Resend failed", detail }, 502);
  }

  await supabase
    .from("contact_messages")
    .update({ email_sent_at: new Date().toISOString(), email_error: null })
    .eq("id", id);

  return json({ ok: true });
});
