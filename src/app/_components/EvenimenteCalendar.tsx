"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import {
  addMonths,
  buildMonthGrid,
  formatMonthLabel,
  indexEvenimenteByDate,
  initialCalendarMonth,
  todayIsoLocal,
  weekdayLabelsRo,
  type EvenimentCalendarItem,
} from "@/lib/evenimente-calendar";
import { evenimentPublicPath, formatEvenimentOra } from "@/lib/evenimente";
import { cn } from "@/lib/utils";

type EvenimenteCalendarProps = {
  items: EvenimentCalendarItem[];
};

export function EvenimenteCalendar({ items }: EvenimenteCalendarProps) {
  const byDate = useMemo(() => indexEvenimenteByDate(items), [items]);
  const [view, setView] = useState(() => initialCalendarMonth(items));
  const today = todayIsoLocal();

  const grid = buildMonthGrid(view.year, view.month);
  const monthLabel = formatMonthLabel(view.year, view.month);

  const goPrev = () => setView((current) => addMonths(current.year, current.month, -1));
  const goNext = () => setView((current) => addMonths(current.year, current.month, 1));
  const goToday = () => {
    const [y, m] = today.split("-").map(Number);
    setView({ year: y, month: m - 1 });
  };

  return (
    <div
      data-home-reveal
      className="overflow-hidden rounded-[1.75rem] border border-[#d5dbc8] bg-white shadow-[0_24px_65px_-52px_rgba(27,36,25,.28)]"
    >
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#e3e7dc] px-5 py-5 sm:px-8 sm:py-6">
        <div>
          <p className="text-xs font-bold uppercase tracking-[.18em] text-[#778262]">Calendar club</p>
          <h3 className="mt-1 text-2xl font-semibold capitalize tracking-[-.04em] text-[#283025] sm:text-3xl">
            {monthLabel}
          </h3>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={goToday}
            className="cursor-pointer rounded-full border border-[#cdd2be] px-4 py-2 text-xs font-bold uppercase tracking-[.12em] text-[#303e2b] transition hover:border-[#899574] hover:bg-[#f5f3ed]"
          >
            Azi
          </button>
          <button
            type="button"
            onClick={goPrev}
            aria-label="Luna anterioară"
            className="flex size-10 cursor-pointer items-center justify-center rounded-full border border-[#cdd2be] text-[#303e2b] transition hover:border-[#899574] hover:bg-[#f5f3ed]"
          >
            <ChevronLeft className="size-5" aria-hidden />
          </button>
          <button
            type="button"
            onClick={goNext}
            aria-label="Luna următoare"
            className="flex size-10 cursor-pointer items-center justify-center rounded-full border border-[#cdd2be] text-[#303e2b] transition hover:border-[#899574] hover:bg-[#f5f3ed]"
          >
            <ChevronRight className="size-5" aria-hidden />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-7 border-b border-[#e3e7dc] bg-[#f8f7f2] text-center text-[10px] font-bold uppercase tracking-[.14em] text-[#778262] sm:text-xs">
        {weekdayLabelsRo.map((label) => (
          <div key={label} className="px-1 py-3 sm:py-3.5">
            {label}
          </div>
        ))}
      </div>

      <div className="grid grid-cols-7">
        {grid.map((cell, index) => {
          if (!cell.iso || cell.day === null) {
            return (
              <div
                key={`pad-${index}`}
                aria-hidden
                className="min-h-[4.5rem] border-b border-r border-[#eceee6] bg-[#faf9f5] last:border-r-0 sm:min-h-[6.5rem] lg:min-h-[7.5rem]"
              />
            );
          }

          const dayEvents = byDate[cell.iso] ?? [];
          const isToday = cell.iso === today;
          const isPast = cell.iso < today;

          return (
            <div
              key={cell.iso}
              className={cn(
                "flex min-h-[4.5rem] flex-col border-b border-r border-[#eceee6] p-1.5 last:border-r-0 sm:min-h-[6.5rem] sm:p-2 lg:min-h-[7.5rem]",
                isPast ? "bg-[#faf9f5]" : "bg-white",
              )}
            >
              <div className="flex items-start justify-between gap-1">
                <span
                  className={cn(
                    "inline-flex size-7 items-center justify-center rounded-full text-xs font-bold sm:text-sm",
                    isToday
                      ? "bg-[#293328] text-white"
                      : isPast
                        ? "text-[#8a9284]"
                        : "text-[#303e2b]",
                  )}
                >
                  {cell.day}
                </span>
              </div>
              <ul className="mt-1 flex min-h-0 flex-1 flex-col gap-1 overflow-hidden">
                {dayEvents.slice(0, 3).map((event) => (
                  <li key={`${cell.iso}-${event.id}`} className="min-w-0">
                    <Link
                      href={evenimentPublicPath(event)}
                      className={cn(
                        "block cursor-pointer truncate rounded-md px-1.5 py-1 text-[10px] font-semibold leading-tight transition sm:text-[11px]",
                        isPast
                          ? "bg-[#e8ebe2] text-[#4a5544] hover:bg-[#dce1c0]"
                          : "bg-[#dce1c0] text-[#293328] hover:bg-[#cfd6b0]",
                      )}
                      title={`${event.titlu} · ${formatEvenimentOra(event.ora_inceput)}`}
                    >
                      <span className="hidden sm:inline">{formatEvenimentOra(event.ora_inceput)} · </span>
                      {event.titlu}
                    </Link>
                  </li>
                ))}
                {dayEvents.length > 3 ? (
                  <li className="px-1.5 text-[10px] font-semibold text-[#687362]">
                    +{dayEvents.length - 3} {dayEvents.length - 3 === 1 ? "eveniment" : "evenimente"}
                  </li>
                ) : null}
              </ul>
            </div>
          );
        })}
      </div>

      <p className="border-t border-[#e3e7dc] px-5 py-4 text-xs leading-5 text-[#687362] sm:px-8">
        Apasă pe un eveniment pentru detalii. Evenimentele pe mai multe zile apar în fiecare zi a
        intervalului.
      </p>
    </div>
  );
}
