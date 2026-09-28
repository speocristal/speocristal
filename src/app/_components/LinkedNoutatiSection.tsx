import { NoutatiArticleCard } from "@/app/_components/NoutatiArticleCard";
import {
  COMPACT_CAROUSEL_DISCOVER_ITEM_CLASS,
  COMPACT_NOUTATI_CAROUSEL_ITEM_CLASS,
  compactNoutatiCarouselListClassName,
  DescoperaToateNoutatileCard,
} from "@/app/_components/noutati-compact-carousel";
import { noutateCover, type NoutateEntry } from "@/lib/noutati";
import { getPlaceholderIndices } from "@/components/ui/card-placeholder";

type LinkedNoutatiSectionProps = {
  noutati: NoutateEntry[];
  className?: string;
};

export function LinkedNoutatiSection({ noutati, className }: LinkedNoutatiSectionProps) {
  const placeholderIndices = getPlaceholderIndices(noutati, noutateCover);
  if (noutati.length === 0) {
    return null;
  }

  return (
    <aside data-home-reveal className={className} aria-labelledby="noutati-peste-heading">
      <p className="text-xs font-bold uppercase tracking-[.2em] text-[#778262]">Mai departe în jurnal</p>
      <h2 id="noutati-peste-heading" className="mt-4 text-3xl font-semibold tracking-[-.06em] sm:text-5xl">
        Noutăți despre această peșteră
      </h2>
      <ul className={compactNoutatiCarouselListClassName()}>
        {noutati.map((noutate, index) => (
          <NoutatiArticleCard
            key={noutate.id}
            entry={noutate}
            index={index}
            placeholderIndex={placeholderIndices[index]}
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
