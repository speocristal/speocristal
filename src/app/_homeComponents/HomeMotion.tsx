"use client";

import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

if (typeof window !== "undefined") gsap.registerPlugin(ScrollTrigger);

type HomeMotionProps = {
  homePage?: boolean;
};

const CLEAR_PROPS = "opacity,transform";

export function HomeMotion({ homePage = false }: HomeMotionProps) {
  useGSAP(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    if (!homePage) {
      gsap.from("[data-hero-reveal]", {
        opacity: 0,
        y: 28,
        duration: 0.85,
        stagger: 0.1,
        ease: "power3.out",
        clearProps: CLEAR_PROPS,
      });

      gsap.utils.toArray<HTMLElement>("[data-home-reveal]").forEach((element) => {
        gsap.from(element, {
          opacity: 0,
          y: element.dataset.homeReveal === "photo" ? 32 : 42,
          scale: element.dataset.homeReveal === "photo" ? 0.96 : 1,
          duration: 0.9,
          ease: "power3.out",
          clearProps: CLEAR_PROPS,
          scrollTrigger: { trigger: element, start: "top 90%", once: true },
        });
      });
      return;
    }

    gsap.from("header [data-hero-reveal]", {
      opacity: 0,
      y: -20,
      duration: 0.75,
      ease: "power3.out",
      clearProps: CLEAR_PROPS,
    });

    gsap.from("#acasa img", {
      scale: 1.07,
      duration: 1.8,
      ease: "power2.out",
      clearProps: "transform",
    });
    gsap.from("#acasa [data-hero-reveal]", {
      opacity: 0,
      y: 34,
      duration: 0.95,
      stagger: 0.14,
      delay: 0.12,
      ease: "power3.out",
      clearProps: CLEAR_PROPS,
    });

    const manifesto = gsap.utils.toArray<HTMLElement>("#despre [data-home-reveal]");
    manifesto.forEach((element, index) => {
      gsap.from(element, {
        opacity: 0,
        x: index === 0 || index === 2 || index === 4 ? -32 : 32,
        y: index > 1 ? 22 : 0,
        scale: element.dataset.homeReveal === "photo" ? 0.97 : 1,
        duration: index > 1 ? 1.05 : 0.85,
        ease: "power3.out",
        clearProps: CLEAR_PROPS,
        scrollTrigger: { trigger: element, start: "top 88%", once: true },
      });
    });

    gsap.from("#explorare h2, #explorare h2 + p", {
      opacity: 0,
      x: -44,
      duration: 0.95,
      stagger: 0.16,
      ease: "power3.out",
      clearProps: CLEAR_PROPS,
      scrollTrigger: { trigger: "#explorare", start: "top 70%", once: true },
    });

    gsap.from("#galerie [data-home-motion='gallery-intro']", {
      opacity: 0,
      x: -42,
      duration: 0.9,
      ease: "power3.out",
      clearProps: CLEAR_PROPS,
      scrollTrigger: { trigger: "#galerie", start: "top 78%", once: true },
    });
    gsap.from("#galerie [data-home-reveal='photo']", {
      opacity: 0,
      scale: 0.94,
      y: 36,
      duration: 1.15,
      ease: "power3.out",
      clearProps: CLEAR_PROPS,
      scrollTrigger: { trigger: "#galerie [data-home-reveal='photo']", start: "top 84%", once: true },
    });
    gsap.from("#galerie [data-home-motion='gallery-panel']", {
      opacity: 0,
      x: 38,
      duration: 0.95,
      ease: "power3.out",
      clearProps: CLEAR_PROPS,
      scrollTrigger: { trigger: "#galerie [data-home-motion='gallery-panel']", start: "top 84%", once: true },
    });

    gsap.from("#sponsori > [data-home-reveal]", {
      opacity: 0,
      y: 32,
      duration: 0.85,
      ease: "power3.out",
      clearProps: CLEAR_PROPS,
      scrollTrigger: { trigger: "#sponsori", start: "top 76%", once: true },
    });
    gsap.from("#sponsori li[data-home-reveal]", {
      opacity: 0,
      y: 24,
      scale: 0.93,
      duration: 0.75,
      stagger: 0.09,
      ease: "back.out(1.15)",
      clearProps: CLEAR_PROPS,
      scrollTrigger: { trigger: "#sponsori ul", start: "top 84%", once: true },
    });

    gsap.utils.toArray<HTMLElement>("#intrebari [data-home-reveal]").forEach((element, index) => {
      gsap.from(element, {
        opacity: 0,
        x: index === 0 ? -36 : 36,
        duration: 0.85,
        ease: "power3.out",
        clearProps: CLEAR_PROPS,
        scrollTrigger: { trigger: element, start: "top 85%", once: true },
      });
    });

    gsap.utils.toArray<HTMLElement>("footer [data-home-reveal]").forEach((element) => {
      gsap.from(element, {
        opacity: 0,
        y: 30,
        duration: 0.8,
        ease: "power3.out",
        clearProps: CLEAR_PROPS,
        scrollTrigger: { trigger: element, start: "top 90%", once: true },
      });
    });
  }, { dependencies: [homePage] });

  return null;
}
