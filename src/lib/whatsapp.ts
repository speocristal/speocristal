/** Cifre pentru wa.me (România: 40 + număr fără leading 0). */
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

export function buildWhatsAppHref(telefon: string, mesaj: string): string {
  const phone = whatsappPhoneDigits(telefon);
  const text = encodeURIComponent(mesaj.trim());
  if (!phone) {
    return text ? `https://wa.me/?text=${text}` : "https://wa.me/";
  }
  return `https://wa.me/${phone}${text ? `?text=${text}` : ""}`;
}

export const DEFAULT_WHATSAPP_MESAJ =
  "Bună! Aș vrea să aflu mai multe despre Clubul Speologic Cristal.";
