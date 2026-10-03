"use client";

/** Fundal hero: Mixkit #45321 „Exploring a deep dark cave” (Mixkit License, gratuit). */
import { useSyncExternalStore } from "react";
import Image from "next/image";

const HOME_HERO_VIDEO_SRC = "/media/home-hero.mp4";
const HOME_HERO_POSTER_SRC = "/media/home-hero-poster.jpg";

type HomeHeroBackgroundProps = {
  posterAlt: string;
};

function subscribeReducedMotion(onChange: () => void) {
  const media = window.matchMedia("(prefers-reduced-motion: reduce)");
  media.addEventListener("change", onChange);
  return () => media.removeEventListener("change", onChange);
}

function getReducedMotion() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export function HomeHeroBackground({ posterAlt }: HomeHeroBackgroundProps) {
  /** false pe server + primul paint client — evită flash cu imagine înainte de video. */
  const reduceMotion = useSyncExternalStore(
    subscribeReducedMotion,
    getReducedMotion,
    () => false,
  );

  const mediaClass =
    "absolute inset-0 size-full object-cover object-[54%_center] lg:object-center";

  if (reduceMotion) {
    return (
      <Image
        data-hero-media
        src={HOME_HERO_POSTER_SRC}
        alt={posterAlt}
        fill
        priority
        sizes="100vw"
        className={mediaClass}
      />
    );
  }

  return (
    <video
      data-hero-media
      className={mediaClass}
      autoPlay
      muted
      loop
      playsInline
      preload="auto"
      aria-hidden
    >
      <source src={HOME_HERO_VIDEO_SRC} type="video/mp4" />
    </video>
  );
}
