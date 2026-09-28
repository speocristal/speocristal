import Link from "next/link";
import { PesteraListingCard } from "@/app/_components/PesteraListingCard";
import { PESTERI_PUBLIC_PATH, pesteraCover, type PesteraEntry } from "@/lib/pesteri";
import {
  COMPACT_CAROUSEL_DISCOVER_ITEM_CLASS,
  COMPACT_CAROUSEL_ITEM_CLASS,
} from "@/app/_components/noutati-compact-carousel";
import { cn } from "@/lib/utils";
import { CaveBackdrop } from "@/components/ui/cave-backdrop";
import { getPlaceholderIndices } from "@/components/ui/card-placeholder";

type LinkedPesteriSectionProps = {
  pesteri: PesteraEntry[];
  className?: string;
};

function DescoperaToatePesterileCard() {
  return (
    <Link
      href={PESTERI_PUBLIC_PATH}
      aria-label="Descoperă toate peșterile"
      className="group flex h-full flex-col overflow-hidden rounded-[1.15rem] bg-[#293328] text-white transition-shadow duration-300 hover:shadow-[0_20px_50px_-28px_rgba(27,36,25,.45)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#596348] sm:rounded-[1.5rem]"
    >
      <div className="relative flex min-h-0 flex-1 flex-col justify-end overflow-hidden p-2.5 sm:min-h-[8rem] sm:p-5">
        <CaveBackdrop bats className="-right-12 -top-7 h-64 w-80 text-[#dce1b7] opacity-25" />
        <p className="relative text-[14px] font-bold uppercase tracking-[.18em] text-[#dce1b7] sm:text-xs">
          Sub munte
        </p>
        <h3 className="relative mt-1 max-w-[14ch] text-[17px] font-semibold leading-snug tracking-[-.04em] sm:mt-2 sm:text-lg">
          Descoperă toate peșterile
        </h3>
      </div>
      <span className="mt-auto shrink-0 px-2.5 pb-2.5 pt-1 text-[14px] font-bold text-[#e0e5ba] sm:px-5 sm:pb-5 sm:pt-2 sm:text-xs">
        Vezi catalogul{" "}
        <span aria-hidden className="inline-block transition-transform duration-300 group-hover:translate-x-0.5">
          ↗
        </span>
      </span>
    </Link>
  );
}

export function LinkedPesteriSection({ pesteri, className }: LinkedPesteriSectionProps) {
  const placeholderIndices = getPlaceholderIndices(pesteri, pesteraCover);
  if (pesteri.length === 0) {
    return null;
  }

  return (
    <aside data-home-reveal className={className}>
      <h2 className="text-3xl font-semibold tracking-[-.06em] sm:text-5xl">Peșteri menționate</h2>
      <ul
        className={cn(
          "mt-8 flex gap-2.5 overflow-x-auto overscroll-x-contain scroll-smooth pb-1",
          "snap-x snap-mandatory scroll-px-5 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden",
          "-mx-5 px-5",
          "sm:mx-0 sm:grid sm:snap-none sm:scroll-px-0 sm:overflow-visible sm:pb-0 sm:px-0",
          "sm:mt-10 sm:grid-cols-2 sm:gap-4 lg:grid-cols-3 xl:grid-cols-4",
        )}
      >
        {pesteri.map((pestera, index) => (
          <PesteraListingCard
            key={pestera.id}
            entry={pestera}
            index={index}
            placeholderIndex={placeholderIndices[index]}
            headingLevel={3}
            variant="compact"
            carouselFixedSize
            className={COMPACT_CAROUSEL_ITEM_CLASS}
          />
        ))}
        <li className={COMPACT_CAROUSEL_DISCOVER_ITEM_CLASS}>
          <DescoperaToatePesterileCard />
        </li>
      </ul>
    </aside>
  );
}
