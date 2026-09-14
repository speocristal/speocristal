"use client";

import { useRef } from "react";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Button } from "@/components/ui/button";
import { SplitChars } from "./SplitChars";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

const FIRST =
  "Refuzăm un viitor în care muntele e doar conținut, grabă și zgomot.";
const SECOND =
  "Introducem Cristal — un club mai atent, mai uman, făcut pentru teren.";

export function Manifesto() {
  const sectionRef = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const section = sectionRef.current;

      if (!section) {
        return;
      }

      const reduced = window.matchMedia(
        "(prefers-reduced-motion: reduce)",
      ).matches;

      if (reduced) {
        return;
      }

      const blocks = gsap.utils.toArray<HTMLElement>("[data-reveal]");

      gsap.from(blocks, {
        opacity: 0,
        y: 28,
        duration: 0.9,
        stagger: 0.12,
        ease: "power2.out",
        scrollTrigger: {
          trigger: section,
          start: "top 78%",
          once: true,
        },
      });

      const chars = section.querySelectorAll(".manifest-line .char");

      gsap.from(chars, {
        opacity: 0,
        y: 10,
        rotateX: 40,
        stagger: 0.01,
        duration: 0.55,
        ease: "power2.out",
        scrollTrigger: {
          trigger: section,
          start: "top 70%",
          once: true,
        },
      });
    },
    { scope: sectionRef },
  );

  return (
    <section
      ref={sectionRef}
      className="bg-paper-100 px-6 py-24 sm:py-32"
      aria-labelledby="acasa-heading"
    >
      <div className="mx-auto max-w-4xl text-center">
        <h1
          id="acasa-heading"
          data-reveal
          className="font-display text-5xl font-light leading-[0.95] tracking-[-0.05em] text-ink-900 sm:text-6xl lg:text-7xl"
        >
          Peștera, <span className="whitespace-nowrap">redescoperită</span>
        </h1>
        <p
          data-reveal
          className="mx-auto mt-6 max-w-xl text-base leading-8 text-ink-600 sm:text-lg"
        >
          Cunoaște Cristal. Un club de speologie gândit pentru atenție,
          sănătate și teren.
        </p>
        <p data-reveal className="mt-4 text-sm text-ink-500">
          ✓ Ieșiri deschise · Oradea · Apuseni
        </p>
        <div data-reveal className="mt-8">
          <Button size="lg" href="/#contact">
            Alătură-te
          </Button>
        </div>
      </div>

      <h2 id="manifest-heading" className="sr-only">
        Manifest
      </h2>
      <p className="manifest-line mx-auto mt-20 max-w-4xl text-center font-display text-3xl font-light leading-snug tracking-[-0.04em] text-ink-900 [perspective:900px] sm:mt-24 sm:text-5xl">
        <SplitChars text={FIRST} />
      </p>
      <p className="manifest-line mx-auto mt-10 max-w-3xl text-center font-display text-3xl font-light leading-snug tracking-[-0.04em] text-ink-900 [perspective:900px] sm:mt-14 sm:text-5xl">
        <SplitChars text={SECOND} />
      </p>
    </section>
  );
}
