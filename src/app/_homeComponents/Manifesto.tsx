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

const LINE =
  "Un club de speologie din Oradea, gândit pentru atenție, sănătate și teren.";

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
      className="bg-paper-100 px-6 py-20 sm:py-30 lg:py-40 h-[60vh] flex items-center justify-center"
      aria-labelledby="manifest-heading"
    >
      <div className="mx-auto max-w-3xl text-center">
      <h2
          id="manifest-heading"
          data-reveal
          className="font-display text-5xl font-light leading-[0.95] tracking-[-0.05em] text-ink-900 sm:text-6xl lg:text-7xl"
        >
          Peștera, <span className="whitespace-nowrap">redescoperită</span>
        </h2>
        <p className="manifest-line mx-auto mt-8 max-w-[18em] font-display text-2xl font-light leading-snug tracking-[-0.03em] text-ink-900 [perspective:900px] sm:mt-10 sm:text-3xl">
          <SplitChars text={LINE} />
        </p>
        <div data-reveal className="mt-10">
          <Button size="lg" href="/#contact">
            Alătură-te
          </Button>
        </div>
      </div>
    </section>
  );
}
