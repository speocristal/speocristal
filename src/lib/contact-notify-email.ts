import "server-only";

const DEFAULT_RESEND_FROM =
  "Clubul de Speologie Cristal Oradea <onboarding@resend.dev>";

function escapeHtml(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

export type ContactMessagePayload = {
  id: number;
  nume: string;
  email: string;
  mesaj: string;
};

export async function sendContactNotificationEmail(
  message: ContactMessagePayload,
): Promise<{ ok: true } | { ok: false; detail: string }> {
  const resendKey = process.env.RESEND_API_KEY;
  if (!resendKey) {
    return { ok: false, detail: "RESEND_API_KEY is not configured" };
  }

  const toEmail = process.env.CONTACT_TO_EMAIL ?? "speocristal@gmail.com";
  const fromEmail =
    process.env.CONTACT_FROM_EMAIL?.trim() || DEFAULT_RESEND_FROM;

  const subject = `[Contact site] Mesaj de la ${message.nume}`;
  const html = `
    <p><strong>Nume:</strong> ${escapeHtml(message.nume)}</p>
    <p><strong>Email:</strong> ${escapeHtml(message.email)}</p>
    <p><strong>Mesaj:</strong></p>
    <p style="white-space:pre-wrap">${escapeHtml(message.mesaj)}</p>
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
      reply_to: message.email,
      subject,
      html,
      text: `Nume: ${message.nume}\nEmail: ${message.email}\n\n${message.mesaj}`,
    }),
  });

  if (!res.ok) {
    const detail = await res.text();
    return { ok: false, detail: detail.slice(0, 500) };
  }

  return { ok: true };
}