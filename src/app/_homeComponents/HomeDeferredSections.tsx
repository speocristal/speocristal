"use client";

import dynamic from "next/dynamic";

const HorizontalImage = dynamic(
  () => import("./HorizontalImage").then((m) => m.HorizontalImage),
  {
    ssr: false,
    loading: () => (
      <section className="min-h-[540px] bg-[#f5f3ed] sm:min-h-[620px]" aria-hidden />
    ),
  },
);

const Gallery = dynamic(() => import("./Gallery").then((m) => m.Gallery), {
  ssr: false,
  loading: () => (
    <section className="min-h-[440px] bg-[#f5f3ed] sm:min-h-[620px]" aria-hidden />
  ),
});

/** Secțiuni grele (GSAP + imagini) — doar client, fără mismatch la hidratare. */
export function HomeDeferredSections() {
  return (
    <>
      <HorizontalImage />
      <Gallery />
    </>
  );
}
