"use client";

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";

const HomeMotion = dynamic(
  () => import("./HomeMotion").then((m) => m.HomeMotion),
  { ssr: false },
);

/**
 * Animații GSAP doar desktop (≥1024px). Pe mobile Lighthouse / telefon evităm
 * ScrollTrigger + chunk GSAP — animațiile desktop rămân neschimbate.
 */
export function HomePageEffects() {
  const [enableMotion, setEnableMotion] = useState(false);

  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const desktop = window.matchMedia("(min-width: 1024px)").matches;
    if (!reduced && desktop) {
      setEnableMotion(true);
    }
  }, []);

  if (!enableMotion) {
    return null;
  }

  return <HomeMotion homePage />;
}
