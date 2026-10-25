"use client";

import { useEffect, useState } from "react";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

if (typeof window !== "undefined") gsap.registerPlugin(ScrollTrigger);

type HomeMotionProps = {
  homePage?: boolean;
};

const CLEAR_PROPS = "opacity,transform";

/** `[data-home-reveal]` match-uiește și `data-home-reveal="photo"` — fotografiile rămân afară. */
const TEXT_REVEAL = "[data-home-reveal]:not([data-home-reveal='photo'])";

/** Fără opacity inline înainte de trigger — altfel mismatch la hidratare (React vs GSAP). */
const SCROLL_FROM = { immediateRender: false, clearProps: CLEAR_PROPS } as const;

const boundHomeSections = new Set<string>();

function bindHomePageScrollReveals() {
  bindOnce("despre", () => document.querySelector("#despre"), () => {
    fadeInOnScroll(`#despre ${TEXT_REVEAL}`, {
      trigger: "#despre",
      start: "top 82%",
      stagger: 0.09,
      duration: 0.75,
    });
  });

  bindOnce("galerie", () => document.querySelector("#galerie"), () => {
    fadeInOnScroll(`#galerie ${TEXT_REVEAL}`, {
      trigger: "#galerie",
      start: "top 80%",
      stagger: 0.1,
      duration: 0.85,
    });
  });

  bindOnce("sponsori", () => document.querySelector("#sponsori"), () => {
    fadeInOnScroll("#sponsori > [data-home-reveal]", {
      trigger: "#sponsori",
      start: "top 76%",
    });
    fadeInOnScroll("#sponsori [data-sponsors-carousel]", {
      trigger: "#sponsori",
      start: "top 82%",
    });
  });

  bindOnce("intrebari", () => document.querySelector("#intrebari"), () => {
    fadeInOnScroll(`#intrebari ${TEXT_REVEAL}`, {
      trigger: "#intrebari",
      start: "top 85%",
      stagger: 0.08,
    });
  });

  bindOnce("footer", () => document.querySelector("footer"), () => {
    gsap.utils.toArray<HTMLElement>(`footer ${TEXT_REVEAL}`).forEach((element) => {
      fadeInOnScroll(element, { start: "top 90%" });
    });
  });

  requestAnimationFrame(() => ScrollTrigger.refresh());
}

function bindOnce(key: string, ready: () => Element | null, bind: () => void) {
  if (boundHomeSections.has(key)) return;
  if (!ready()) return;
  boundHomeSections.add(key);
  bind();
}

function fadeInOnScroll(
  targets: gsap.DOMTarget,
  options?: { start?: string; stagger?: number; duration?: number; trigger?: gsap.DOMTarget },
) {
  gsap.from(targets, {
    opacity: 0,
    duration: options?.duration ?? 0.8,
    stagger: options?.stagger ?? 0,
    ease: "power2.out",
    ...SCROLL_FROM,
    scrollTrigger: {
      trigger: options?.trigger ?? targets,
      start: options?.start ?? "top 88%",
      once: true,
      toggleActions: "play none none none",
    },
  });
}

export function HomeMotion({ homePage = false }: HomeMotionProps) {
  const [motionReady, setMotionReady] = useState(false);

  useEffect(() => {
    setMotionReady(true);
  }, []);

  useGSAP(() => {
    if (!motionReady) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let cancelled = false;
    let ctx: gsap.Context | undefined;

    const frame = requestAnimationFrame(() => {
      if (cancelled) return;

      ctx = gsap.context(() => {
        if (!homePage) {
          gsap.from("[data-hero-reveal]", {
            opacity: 0,
            duration: 0.85,
            stagger: 0.1,
            ease: "power3.out",
            clearProps: CLEAR_PROPS,
          });

          gsap.utils.toArray<HTMLElement>(TEXT_REVEAL).forEach((element) => {
            fadeInOnScroll(element, { start: "top 90%" });
          });
          return;
        }

        const heroEntrance = gsap.matchMedia();
        heroEntrance.add(
          "(min-width: 1024px) and (prefers-reduced-motion: no-preference)",
          () => {
            gsap.from("header [data-hero-reveal]", {
              opacity: 0,
              duration: 0.75,
              ease: "power3.out",
              clearProps: CLEAR_PROPS,
            });
            gsap.from("#acasa [data-hero-media]", {
              scale: 1.07,
              duration: 1.8,
              ease: "power2.out",
              clearProps: "transform",
            });
            gsap.from("#acasa [data-hero-reveal]", {
              opacity: 0,
              duration: 0.95,
              stagger: 0.14,
              delay: 0.12,
              ease: "power3.out",
              clearProps: CLEAR_PROPS,
            });
          },
        );

        bindHomePageScrollReveals();

        const onDeferred = () => bindHomePageScrollReveals();
        window.addEventListener("speocristal:home-deferred", onDeferred);

        return () => {
          heroEntrance.revert();
          window.removeEventListener("speocristal:home-deferred", onDeferred);
        };
      });
    });

    return () => {
      cancelled = true;
      cancelAnimationFrame(frame);
      ctx?.revert();
      boundHomeSections.clear();
    };
  }, { dependencies: [homePage, motionReady] });

  return null;
}
