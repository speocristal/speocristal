"use client";

import { useRef } from "react";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Button } from "@/components/ui/button";
import { PlaceholderImage } from "@/components/ui/placeholder-image";
import { photos } from "./photos";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

type Slide = {
  id: string;
  src: string;
  alt: string;
  tone?: "navy" | "forest" | "mist" | "paper";
  overlay?: boolean;
};

const SLIDES: Slide[] = [
  {
    id: "meadow",
    src: photos.meadow,
    alt: "Pajiște verde, în lumină de zi",
    tone: "paper",
  },
  {
    id: "flowers",
    src: photos.wildflowers,
    alt: "Câmp de lalele în lumină de zi",
    tone: "paper",
    overlay: true,
  },
];

export function Hero() {
  const wrapperRef = useRef<HTMLElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const wrapper = wrapperRef.current;
      const track = trackRef.current;

      if (!wrapper || !track) {
        return;
      }

      const media = gsap.matchMedia();

      media.add(
        "(min-width: 1024px) and (prefers-reduced-motion: no-preference)",
        () => {
          const distance = () =>
            Math.max(0, track.scrollWidth - window.innerWidth);

          const setHeight = () => {
            wrapper.style.height = `${window.innerHeight + distance()}px`;
          };

          setHeight();

          const tween = gsap.to(track, {
            x: () => -distance(),
            ease: "none",
            scrollTrigger: {
              trigger: wrapper,
              start: "top top",
              end: () => `+=${distance()}`,
              scrub: true,
              invalidateOnRefresh: true,
            },
          });

          ScrollTrigger.addEventListener("refreshInit", setHeight);
          requestAnimationFrame(() => {
            setHeight();
            ScrollTrigger.refresh();
          });

          return () => {
            ScrollTrigger.removeEventListener("refreshInit", setHeight);
            wrapper.style.height = "";
            tween.scrollTrigger?.kill();
            tween.kill();
          };
        },
      );

      return () => media.revert();
    },
    { scope: wrapperRef },
  );

  return (
    <section
      id="acasa"
      ref={wrapperRef}
      className="relative overflow-x-clip bg-paper-100"
    >
      <div className="top-0 overflow-hidden motion-safe:lg:sticky motion-safe:lg:h-screen">
        <div
          ref={trackRef}
          className="flex w-full flex-col gap-y-3 will-change-transform motion-safe:lg:absolute motion-safe:lg:inset-y-0 motion-safe:lg:left-0 motion-safe:lg:h-screen motion-safe:lg:w-max motion-safe:lg:flex-row motion-safe:lg:items-center motion-safe:lg:gap-y-0 lg:gap-x-5 lg:px-5"
        >
          {SLIDES.map((slide) => (
            <article
              key={slide.id}
              className="relative w-full shrink-0 px-5 py-4 max-lg:h-[70vh] sm:px-6 lg:h-[88vh] lg:w-[88vw] lg:px-0 lg:py-0"
            >
              <PlaceholderImage
                src={slide.src}
                tone={slide.tone}
                alt={slide.alt}
                priority={slide.id === "meadow" || slide.id === "flowers"}
                className="size-full rounded-[1.5rem] lg:rounded-[2rem]"
                sizes="(min-width: 1024px) 78vw, 100vw"
              />
              {slide.overlay ? (
                <div className="absolute inset-0 flex flex-col justify-end rounded-[1.5rem] bg-gradient-to-t from-ink-900/55 via-ink-900/10 to-transparent p-8 lg:rounded-[2rem] lg:p-12">
                  <h1 className="max-w-[11em] font-display text-5xl font-light leading-[0.95] tracking-[-0.05em] text-paper-50 sm:text-6xl lg:text-7xl">
                    Peștera,{" "}
                    <span className="whitespace-nowrap">redescoperită</span>
                  </h1>
                  <p className="mt-5 max-w-[18em] text-base leading-7 text-paper-50/90 sm:text-lg">
                    Cunoaște Cristal. Un club de speologie gândit pentru
                    atenție, sănătate și teren.
                  </p>
                  <p className="mt-4 text-sm text-paper-50/80">
                    ✓ Ieșiri deschise · Oradea · Apuseni
                  </p>
                  <div className="mt-7">
                    <Button size="lg" href="/#contact">
                      Alătură-te
                    </Button>
                  </div>
                </div>
              ) : null}
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
