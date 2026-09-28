import { NoutatiArticleCard } from "@/app/_components/NoutatiArticleCard";
import {
  COMPACT_CAROUSEL_DISCOVER_ITEM_CLASS,
  COMPACT_NOUTATI_CAROUSEL_ITEM_CLASS,
  compactNoutatiCarouselListClassName,
  DescoperaToateNoutatileCard,
} from "@/app/_components/noutati-compact-carousel";
import type { NoutateEntry } from "@/lib/noutati";

type AlteNoutatiSectionProps = {
  noutati: NoutateEntry[];
  className?: string;
};

export function AlteNoutatiSection({ noutati, className }: AlteNoutatiSectionProps) {
  if (noutati.length === 0) {
    return null;
  }

  return (
    <aside data-home-reveal className={className} aria-labelledby="altele-heading">
      <p className="text-xs font-bold uppercase tracking-[.2em] text-[#778262]">Mai departe în jurnal</p>
      <h2 id="altele-heading" className="mt-4 text-3xl font-semibold tracking-[-.06em] sm:text-5xl">
        Alte noutăți
      </h2>
      <ul className={compactNoutatiCarouselListClassName()}>
        {noutati.map((item, index) => (
          <NoutatiArticleCard
            key={item.id}
            entry={item}
            index={index}
            variant="compact"
            carouselFixedSize
            className={COMPACT_NOUTATI_CAROUSEL_ITEM_CLASS}
          />
        ))}
        <li className={COMPACT_CAROUSEL_DISCOVER_ITEM_CLASS}>
          <DescoperaToateNoutatileCard />
        </li>
      </ul>
    </aside>
  );
}
