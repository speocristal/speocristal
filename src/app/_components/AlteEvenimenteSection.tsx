import { EvenimentCard } from "@/app/_components/EvenimentCard";
import { evenimentCover, type EvenimentEntry } from "@/lib/evenimente";
import { getPlaceholderIndices } from "@/components/ui/card-placeholder";

type AlteEvenimenteSectionProps = {
  evenimente: EvenimentEntry[];
  className?: string;
};

export function AlteEvenimenteSection({ evenimente, className }: AlteEvenimenteSectionProps) {
  if (evenimente.length === 0) {
    return null;
  }

  const placeholderIndices = getPlaceholderIndices(evenimente, evenimentCover);

  return (
    <aside data-home-reveal className={className} aria-labelledby="alte-evenimente-heading">
      <p className="text-xs font-bold uppercase tracking-[.2em] text-[#778262]">Mai departe</p>
      <h2 id="alte-evenimente-heading" className="mt-4 text-3xl font-semibold tracking-[-.06em] sm:text-5xl">
        Alte evenimente
      </h2>
      <ul className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3 lg:gap-6">
        {evenimente.map((entry, index) => (
          <EvenimentCard
            key={entry.id}
            entry={entry}
            index={index}
            placeholderIndex={placeholderIndices[index]}
            headingLevel={2}
          />
        ))}
      </ul>
    </aside>
  );
}
