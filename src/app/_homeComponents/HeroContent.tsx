"use client";

import { useRef } from "react";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { SplitChars } from "./SplitChars";

const HEADING = "Clubul de Speologie Cristal Oradea";
const SUBTITLE =
  "Cercetăm zone carstice, descoperim, explorăm și protejăm peșteri, legăm prietenii care continuă și la suprafață. Hai cu noi în lumea subterană!";

export function HeroContent() {
  const rootRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const root = rootRef.current;

      if (!root) {
        return;
      }

      const reduced = window.matchMedia(
        "(prefers-reduced-motion: reduce)",
      ).matches;

      if (reduced) {
        return;
      }

      const chars = root.querySelectorAll(".char");

      gsap.from(chars, {
        opacity: 0,
        y: 10,
        rotateX: 40,
        stagger: 0.01,
        duration: 0.55,
        ease: "power2.out",
        delay: 0.15,
      });
    },
    { scope: rootRef },
  );

  return (
    <div
      ref={rootRef}
      className="mt-[10vh] flex max-w-3xl flex-col gap-10 lg:mt-[12vh]"
    >
      <h1
        id="acasa-heading"
        className="font-display text-5xl font-light leading-[0.92] tracking-[-0.05em] text-white sm:text-6xl lg:text-7xl xl:text-[5.25rem]"
      >
        {HEADING}
      </h1>
      <p className="text-base leading-6 text-white [perspective:900px] sm:text-xl sm:leading-7 lg:text-2xl lg:leading-8">
        <SplitChars text={SUBTITLE} />
      </p>
    </div>
  );
}
