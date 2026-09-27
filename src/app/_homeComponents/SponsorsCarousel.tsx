"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import { ArrowUpRight } from "lucide-react";
import type { HomeSponsorItem } from "@/lib/home-data";
import { isPublicStorageImageUrl } from "@/lib/storage-images";
import { PAGINI_HERO_BUCKET } from "@/lib/pagini-hero";

const CARD_CLASS =
  "group relative flex h-full w-[72vw] shrink-0 flex-col items-center justify-center gap-4 border-b border-r border-white/15 px-4 py-8 text-center transition-colors duration-300 sm:w-[42vw] md:w-[32vw] lg:w-[24vw] xl:w-[20vw]";

function SponsorCardContent({ sponsor }: { sponsor: HomeSponsorItem }) {
  const external = (sponsor.href?.trim() || "").startsWith("http");
  const optimizable =
    sponsor.logoUrl && isPublicStorageImageUrl(sponsor.logoUrl, PAGINI_HERO_BUCKET);

  return (
    <>
      {sponsor.logoUrl ? (
        optimizable ? (
          <div className="relative h-12 w-full max-w-[140px]">
            <Image
              src={sponsor.logoUrl}
              alt=""
              fill
              sizes="140px"
              className="object-contain object-center transition-opacity duration-300 group-hover:opacity-90"
            />
          </div>
        ) : (
          // eslint-disable-next-line @next/next/no-img-element -- URL extern
          <img
            src={sponsor.logoUrl}
            alt=""
            className="max-h-12 max-w-[140px] object-contain"
          />
        )
      ) : (
        <span className="text-xl font-extrabold tracking-[-.075em] sm:text-2xl">{sponsor.name}</span>
      )}
      {sponsor.logoUrl ? <span className="sr-only">{sponsor.name}</span> : null}
      {external ? (
        <ArrowUpRight
          aria-hidden
          className="absolute right-4 top-4 size-4 opacity-50 transition-[opacity,transform] duration-300 group-hover:translate-x-0.5 group-hover:opacity-100"
        />
      ) : null}
    </>
  );
}

function SponsorCard({ sponsor }: { sponsor: HomeSponsorItem }) {
  const href = sponsor.href?.trim() || "#";
  const external = href.startsWith("http");

  if (external) {
    return (
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={`${sponsor.name} — site partener`}
        className={`${CARD_CLASS} hover:bg-[#dce1b0] hover:text-[#293328] focus-visible:bg-[#dce1b0] focus-visible:text-[#293328] focus-visible:outline-2 focus-visible:outline-offset-[-4px] focus-visible:outline-white`}
      >
        <SponsorCardContent sponsor={sponsor} />
      </a>
    );
  }

  return (
    <div className={CARD_CLASS}>
      <SponsorCardContent sponsor={sponsor} />
    </div>
  );
}

export function SponsorsCarousel({ sponsors }: { sponsors: HomeSponsorItem[] }) {
  const viewportRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const viewport = viewportRef.current;
    if (!viewport) {
      return;
    }

    const onWheel = (event: WheelEvent) => {
      if (Math.abs(event.deltaX) > Math.abs(event.deltaY) && Math.abs(event.deltaX) > 2) {
        event.preventDefault();
      }
    };

    viewport.addEventListener("wheel", onWheel, { passive: false });
    return () => viewport.removeEventListener("wheel", onWheel);
  }, []);

  if (sponsors.length === 0) {
    return null;
  }

  const durationSeconds = Math.max(18, sponsors.length * 4);
  const loop = [...sponsors, ...sponsors];

  if (sponsors.length === 1) {
    return (
      <div
        data-sponsors-carousel
        className="h-44 w-full overflow-hidden border-l border-t border-white/15 sm:h-52"
        aria-label="Sponsori"
      >
        <SponsorCard sponsor={sponsors[0]} />
      </div>
    );
  }

  return (
    <div
      ref={viewportRef}
      data-sponsors-carousel
      className="relative isolate h-44 w-full overflow-hidden border-l border-t border-white/15 touch-pan-y overscroll-x-none [contain:paint] sm:h-52"
      aria-label="Sponsori"
    >
      <div
        className="sponsors-marquee-track absolute left-0 top-0 flex h-full w-max will-change-transform motion-reduce:static motion-reduce:h-auto motion-reduce:w-full motion-reduce:flex-wrap motion-reduce:will-change-auto"
        style={{ ["--sponsors-marquee-duration" as string]: `${durationSeconds}s` }}
      >
        {loop.map((sponsor, index) => (
          <SponsorCard key={`${sponsor.id}-${index}`} sponsor={sponsor} />
        ))}
      </div>
    </div>
  );
}
