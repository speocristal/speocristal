/** href `tel:` pentru apel (RO: 07… → +407…). */
export function telefonTelHref(telefon: string): string | null {
  const digits = telefon.replace(/\D/g, "");
  if (!digits) {
    return null;
  }
  if (digits.startsWith("40")) {
    return `tel:+${digits}`;
  }
  if (digits.startsWith("0")) {
    return `tel:+4${digits}`;
  }
  return `tel:+${digits}`;
}
