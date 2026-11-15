import "server-only";

import type { AvizCavitate } from "@/lib/avize";

const AVIZE_CERERE_TO_EMAIL = "speocristal@gmail.com";

function escapeHtml(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

export type AvizCerereEmailPayload = {
  entry: AvizCavitate;
  autor: string;
  contactUrgent: string;
  mesaj: string;
  trimisDeEmail: string;
};

export async function sendAvizCerereEmail(
  payload: AvizCerereEmailPayload,
): Promise<{ ok: true } | { ok: false; detail: string }> {
  const resendKey = process.env.RESEND_API_KEY;
  if (!resendKey) {
    return { ok: false, detail: "RESEND_API_KEY nu este configurat." };
  }

  const fromEmail =
    process.env.CONTACT_FROM_EMAIL ??
    "Clubul de Speologie Cristal Oradea <onboarding@resend.dev>";

  const subject = `[Aviz CPS ${payload.entry.an}] Cerere intrare — ${payload.entry.denumire_cavitate}`;
  const senderEmail = payload.trimisDeEmail.trim();
  const cc =
    senderEmail.toLowerCase() === AVIZE_CERERE_TO_EMAIL.toLowerCase() ? undefined : [senderEmail];
  const html = `
    <p><strong>Cerere aviz CPS</strong> — trimisă din panoul de administrare Cristal.</p>
    <p><strong>Cavitate:</strong> ${escapeHtml(payload.entry.denumire_cavitate)}<br/>
    <strong>Inventar:</strong> ${escapeHtml(payload.entry.nr_inventar)}<br/>
    <strong>An aviz:</strong> ${payload.entry.an}</p>
    <p><strong>Autor cerere:</strong> ${escapeHtml(payload.autor)} (${escapeHtml(payload.trimisDeEmail)})<br/>
    <strong>Contact urgență:</strong> ${escapeHtml(payload.contactUrgent)}</p>
    <p><strong>Mesaj:</strong></p>
    <p style="white-space:pre-wrap">${escapeHtml(payload.mesaj)}</p>
  `.trim();

  const text = [
    `Cerere aviz CPS ${payload.entry.an}`,
    `Cavitate: ${payload.entry.denumire_cavitate}`,
    `Inventar: ${payload.entry.nr_inventar}`,
    `Autor: ${payload.autor} (${payload.trimisDeEmail})`,
    `Contact urgență: ${payload.contactUrgent}`,
    "",
    payload.mesaj,
  ].join("\n");

  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${resendKey}`,
      "Content-Type": "application/json",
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

  return { ok: true };
}