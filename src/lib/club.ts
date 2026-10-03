/** Denumirea oficială afișată în site. */
export const CLUB_NAME = "Clubul de Speologie Cristal Oradea";

/** Data înființării, consemnată în cronologia clubului pentru 1981. */
export const CLUB_FOUNDED = { year: 1980, month: 11, day: 19 } as const;

export function getClubAge(now: Date = new Date()): number {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: "Europe/Bucharest",
    year: "numeric",
    month: "numeric",
    day: "numeric",
  }).formatToParts(now);
  const value = (type: Intl.DateTimeFormatPartTypes) =>
    Number(parts.find((part) => part.type === type)?.value);
  const month = value("month");
  const beforeAnniversary =
    month < CLUB_FOUNDED.month ||
    (month === CLUB_FOUNDED.month && value("day") < CLUB_FOUNDED.day);

  return Math.max(0, value("year") - CLUB_FOUNDED.year - Number(beforeAnniversary));
}
