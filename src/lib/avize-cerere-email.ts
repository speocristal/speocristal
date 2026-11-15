import "server-only";

import type { AvizCavitate } from "@/lib/avize";

export const AVIZE_CERERE_TO_EMAIL = "galdaniel9620@gmail.com";
const AVIZE_CERERE_CC_EMAIL = "speocristal@gmail.com";

const DEFAULT_RESEND_FROM =
  "Clubul de Speologie Cristal Oradea <onboarding@resend.dev>";

function escapeHtml(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function resolveAvizCerereFromEmail(): string {
  return (
    process.env.AVIZE_CERERE_FROM_EMAIL?.trim() ||
    process.env.CONTACT_FROM_EMAIL?.trim() ||
    DEFAULT_RESEND_FROM
  );
}

export type AvizCerereEmailPayload = {
  entry: AvizCavitate;
  autor: string;
  contactUrgent: string;
  mesaj: string;
  trimisDeEmail: string;
  requestToken: string;
};

export async function sendAvizCerereEmail(
  payload: AvizCerereEmailPayload,
): Promise<{ ok: true; id: string | null } | { ok: false; detail: string }> {
  const resendKey = process.env.RESEND_API_KEY;
  if (!resendKey) {
    return { ok: false, detail: "RESEND_API_KEY nu este configurat." };
  }

  const fromEmail = resolveAvizCerereFromEmail();

  const subject = `[Aviz CPS ${payload.entry.an}] Cerere intrare — ${payload.entry.denumire_cavitate}`;
  const senderEmail = payload.trimisDeEmail.trim();
  const toNormalized = AVIZE_CERERE_TO_EMAIL.toLowerCase();
  const cc = [...new Set([AVIZE_CERERE_CC_EMAIL, senderEmail].map((email) => email.toLowerCase()))]
    .filter((email) => email !== toNormalized);
  const html = `
    <div style="white-space:pre-wrap;font-family:Arial,sans-serif;line-height:1.55">${escapeHtml(payload.mesaj)}</div>
  `.trim();

  const text = payload.mesaj;

  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${resendKey}`,
      "Content-Type": "application/json",
      "Idempotency-Key": `aviz-cerere/${payload.requestToken}`,
    },
    body: JSON.stringify({
      from: fromEmail,
      to: [AVIZE_CERERE_TO_EMAIL],
      cc,
      reply_to: senderEmail,
      subject,
      html,
      text,
    }),
  });

  if (!res.ok) {
    const detail = await res.text();
    return { ok: false, detail: detail.slice(0, 500) };
  }

  const response = (await res.json()) as { id?: unknown };
  return { ok: true, id: typeof response.id === "string" ? response.id : null };
}