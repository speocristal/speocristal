import type { EvenimentEntry } from "@/lib/evenimente";

export type EvenimentCalendarItem = {
  id: number;
  slug: string;
  titlu: string;
  data_inceput: string;
  data_sfarsit: string | null;
  ora_inceput: string;
};

const weekdayLabelsRo = ["Lun", "Mar", "Mie", "Joi", "Vin", "Sâm", "Dum"] as const;

export function evenimentCalendarItems(entries: EvenimentEntry[]): EvenimentCalendarItem[] {
  return entries.map((entry) => ({
    id: entry.id,
    slug: entry.slug,
    titlu: entry.titlu,
    data_inceput: entry.data_inceput,
    data_sfarsit: entry.data_sfarsit,
    ora_inceput: entry.ora_inceput,
  }));
}

function parseIsoDate(iso: string) {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(y, m - 1, d);
}

function isoFromDate(date: Date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

/** Zilele calendaristice acoperite de eveniment (inclusiv interval). */
export function evenimentOccurrenceDates(
  entry: Pick<EvenimentEntry, "data_inceput" | "data_sfarsit">,
): string[] {
  const start = parseIsoDate(entry.data_inceput);
  const end = entry.data_sfarsit ? parseIsoDate(entry.data_sfarsit) : start;
  const dates: string[] = [];
  const cursor = new Date(start);
  while (cursor.getTime() <= end.getTime()) {
    dates.push(isoFromDate(cursor));
    cursor.setDate(cursor.getDate() + 1);
  }
  return dates;
}

export function indexEvenimenteByDate(items: EvenimentCalendarItem[]): Record<string, EvenimentCalendarItem[]> {
  const index: Record<string, EvenimentCalendarItem[]> = {};

  for (const item of items) {
    for (const iso of evenimentOccurrenceDates(item)) {
      if (!index[iso]) {
        index[iso] = [];
      }
      if (!index[iso].some((existing) => existing.id === item.id)) {
        index[iso].push(item);
      }
    }
  }

  for (const iso of Object.keys(index)) {
    index[iso].sort((a, b) => a.ora_inceput.localeCompare(b.ora_inceput));
  }

  return index;
}

export function todayIsoLocal() {
  return isoFromDate(new Date());
}

export function monthStart(year: number, month: number) {
  return new Date(year, month, 1);
}

export function addMonths(year: number, month: number, delta: number) {
  const date = new Date(year, month + delta, 1);
  return { year: date.getFullYear(), month: date.getMonth() };
}

/** Lună = 0–11. Săptămâna începe luni. */
export function buildMonthGrid(year: number, month: number) {
  const first = new Date(year, month, 1);
  const offset = (first.getDay() + 6) % 7;
  const grid: Array<{ iso: string | null; day: number | null }> = [];

  for (let i = 0; i < offset; i++) {
    grid.push({ iso: null, day: null });
  }

  const daysInMonth = new Date(year, month + 1, 0).getDate();
  for (let day = 1; day <= daysInMonth; day++) {
    grid.push({ iso: isoFromDate(new Date(year, month, day)), day });
  }

  while (grid.length % 7 !== 0) {
    grid.push({ iso: null, day: null });
  }

  return grid;
}

export function formatMonthLabel(year: number, month: number) {
  return new Intl.DateTimeFormat("ro-RO", { month: "long", year: "numeric" }).format(
    new Date(year, month, 1),
  );
}

export function initialCalendarMonth(items: EvenimentCalendarItem[]) {
  const today = todayIsoLocal();
  const [ty, tm] = today.split("-").map(Number);

  const future = items
    .map((item) => item.data_inceput)
    .filter((iso) => iso >= today)
    .sort()[0];

  if (future) {
    const [y, m] = future.split("-").map(Number);
    return { year: y, month: m - 1 };
  }

  const latest = items.map((item) => item.data_inceput).sort().at(-1);
  if (latest) {
    const [y, m] = latest.split("-").map(Number);
    return { year: y, month: m - 1 };
  }

  return { year: ty, month: tm - 1 };
}

export { weekdayLabelsRo };
