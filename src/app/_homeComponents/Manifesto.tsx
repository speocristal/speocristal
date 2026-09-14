"use client";

import { useRef } from "react";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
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

      const lines = section.querySelectorAll(".manifest-line .char");

      gsap.from(lines, {
        opacity: 0,
        y: 12,
        rotateX: 40,
        stagger: 0.012,
        duration: 0.6,
        ease: "power2.out",
        scrollTrigger: {
          trigger: section,
          start: "top 75%",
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
      aria-labelledby="manifest-heading"
    >
      <h2 id="manifest-heading" className="sr-only">
        Manifest
      </h2>
      <p className="manifest-line mx-auto max-w-4xl text-center font-display text-3xl font-light leading-snug tracking-[-0.04em] text-ink-900 [perspective:900px] sm:text-5xl">
        <SplitChars text={FIRST} />
      </p>
      <p className="manifest-line mx-auto mt-12 max-w-3xl text-center font-display text-3xl font-light leading-snug tracking-[-0.04em] text-ink-900 [perspective:900px] sm:mt-16 sm:text-5xl">
        <SplitChars text={SECOND} />
      </p>
    </section>
  );
}
