import { PesteraListingCard } from "@/app/_components/PesteraListingCard";
import type { PesteraEntry } from "@/lib/pesteri";

type LinkedPesteriSectionProps = {
  pesteri: PesteraEntry[];
  className?: string;
};

export function LinkedPesteriSection({ pesteri, className }: LinkedPesteriSectionProps) {
  if (pesteri.length === 0) {
    return null;
  }

  return (
    <aside data-home-reveal className={className}>
      <h2 className="text-3xl font-semibold tracking-[-.06em] sm:text-5xl">Peșteri menționate</h2>
      <ul className="mt-8 grid grid-cols-2 gap-2.5 sm:mt-10 sm:gap-4 lg:grid-cols-3 xl:grid-cols-4">
        {pesteri.map((pestera, index) => (
          <PesteraListingCard
            key={pestera.id}
            entry={pestera}
            index={index}
            headingLevel={3}
            variant="compact"
          />
        ))}
      </ul>
    </aside>
  );
}
