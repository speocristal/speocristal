import { EvenimentCard } from "@/app/_components/EvenimentCard";
import { EvenimenteCalendar } from "@/app/_components/EvenimenteCalendar";
import { evenimentCalendarItems } from "@/lib/evenimente-calendar";
import { evenimentCover, partitionEvenimente, type EvenimentEntry } from "@/lib/evenimente";
import { getPlaceholderIndices } from "@/components/ui/card-placeholder";

type EvenimenteListingSectionProps = {
  entries: EvenimentEntry[];
};

export function EvenimenteListingSection({ entries }: EvenimenteListingSectionProps) {
  const { upcoming, past } = partitionEvenimente(entries);
  const total = entries.length;
  const countLabel = `${total} ${total === 1 ? "eveniment" : "evenimente"}`;

  const upcomingPlaceholders = getPlaceholderIndices(upcoming, evenimentCover);
  const pastPlaceholders = getPlaceholderIndices(past, evenimentCover);

  return (
    <>
      <div
        data-home-reveal
        className="mb-12 flex flex-col justify-between gap-5 border-b border-[#cdd2be] pb-8 sm:mb-14 sm:flex-row sm:items-end"
      >
        <div className="min-w-0">
          <p className="text-xs font-bold uppercase tracking-[.2em] text-[#778262]">01 / Calendar</p>
          <h2
            id="calendar-heading"
            className="mt-4 text-4xl font-semibold leading-[1] tracking-[-.065em] sm:text-6xl"
          >
            Ieșiri și întâlniri
          </h2>
        </div>
        <p className="shrink-0 text-sm text-[#687362]">{countLabel}</p>
      </div>

      <EvenimenteCalendar items={evenimentCalendarItems(entries)} />

      {upcoming.length > 0 ? (
        <div className="mt-16 space-y-8 border-t border-[#cdd2be] pt-16">
          <p
            data-home-reveal
            className="text-xs font-bold uppercase tracking-[.2em] text-[#778262]"
          >
            Urmează
          </p>
          <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 lg:gap-6">
            {upcoming.map((entry, index) => (
              <EvenimentCard
                key={entry.id}
                entry={entry}
                index={index}
                placeholderIndex={upcomingPlaceholders[index]}
                featured={index === 0}
              />
            ))}
          </ul>
        </div>
      ) : null}

      {past.length > 0 ? (
        <div className={upcoming.length > 0 ? "mt-16 space-y-8 border-t border-[#cdd2be] pt-16" : "mt-16 space-y-8 border-t border-[#cdd2be] pt-16"}>
          <p
            data-home-reveal
            className="text-xs font-bold uppercase tracking-[.2em] text-[#778262]"
          >
            Trecute
          </p>
          <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 lg:gap-6">
            {past.map((entry, index) => (
              <EvenimentCard
                key={entry.id}
                entry={entry}
                index={index + upcoming.length}
                placeholderIndex={pastPlaceholders[index]}
              />
            ))}
          </ul>
        </div>
      ) : null}

      {upcoming.length === 0 && past.length > 0 ? (
        <p data-home-reveal className="mt-10 text-center text-sm text-[#657064]">
          Nu avem evenimente viitoare listate acum. Revino curând.
        </p>
      ) : null}
    </>
  );
}
