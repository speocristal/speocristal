/** Cifre pentru wa.me / api.whatsapp.com (fără +, cu prefix țară). */
export function whatsappPhoneDigits(telefon: string): string {
  let digits = telefon.replace(/\D/g, "");
  if (!digits) {
    return "";
  }
  if (digits.startsWith("40")) {
    return digits;
  }
  if (digits.startsWith("0")) {
    return `4${digits}`;
  }
  return `40${digits}`;
}

export const DEFAULT_WHATSAPP_MESAJ =
  "Bună! Aș vrea să aflu mai multe despre Clubul de Speologie Cristal Oradea.";

/** Elimină ghilimele goale din admin și normalizează diacriticele. */
export function normalizeWhatsAppMessage(mesaj: string): string {
  const trimmed = mesaj.trim().normalize("NFC");
  if (trimmed === '""' || trimmed === "''" || trimmed === "„" || trimmed === '"') {
    return DEFAULT_WHATSAPP_MESAJ;
  }
  return trimmed.replace(/^["'""„]+|["'""„]+$/g, "").trim() || DEFAULT_WHATSAPP_MESAJ;
}

/**
 * Link WhatsApp — format api.whatsapp.com (mai stabil pe desktop decât wa.me cu text).
 */
export function buildWhatsAppHref(telefon: string, mesaj: string): string {
  const phone = whatsappPhoneDigits(telefon);
  const text = encodeURIComponent(normalizeWhatsAppMessage(mesaj));

  if (!phone) {
    return `https://api.whatsapp.com/send?text=${text}`;
  }

  return `https://api.whatsapp.com/send?phone=${phone}&text=${text}`;
}
