"use client";

import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

if (typeof window !== "undefined") gsap.registerPlugin(ScrollTrigger);

export function HomeMotion() {
  useGSAP(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    gsap.from("[data-hero-reveal]", {
      autoAlpha: 0,
      y: 28,
      duration: 0.85,
      stagger: 0.1,
      ease: "power3.out",
      clearProps: "all",
    });

    gsap.utils.toArray<HTMLElement>("[data-home-reveal]").forEach((element) => {
      gsap.fromTo(element,
        { autoAlpha: 0, y: element.dataset.homeReveal === "photo" ? 32 : 42, scale: element.dataset.homeReveal === "photo" ? 0.96 : 1 },
        {
          autoAlpha: 1,
          y: 0,
          scale: 1,
          duration: 0.9,
          ease: "power3.out",
          scrollTrigger: { trigger: element, start: "top 90%", once: true },
        },
      );
    });
  });

  return null;
}
