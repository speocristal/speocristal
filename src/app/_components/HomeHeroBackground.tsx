"use client";

/** Fundal hero: Mixkit #45321 „Exploring a deep dark cave” (Mixkit License, gratuit). */
import { useEffect, useRef, useSyncExternalStore } from "react";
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

function tryPlay(video: HTMLVideoElement) {
  video.muted = true;
  video.defaultMuted = true;
  const playPromise = video.play();
  if (playPromise !== undefined) {
    playPromise.catch(() => {
      /* iOS uneori refuză până la interacțiune — posterul rămâne vizibil */
    });
  }
}

export function HomeHeroBackground({ posterAlt }: HomeHeroBackgroundProps) {
  const videoRef = useRef<HTMLVideoElement>(null);

  /** false pe server + primul paint client — evită flash cu imagine înainte de video. */
  const reduceMotion = useSyncExternalStore(
    subscribeReducedMotion,
    getReducedMotion,
    () => false,
  );

  useEffect(() => {
    if (reduceMotion) return;
    const video = videoRef.current;
    if (!video) return;

    tryPlay(video);

    const onCanPlay = () => tryPlay(video);
    video.addEventListener("canplay", onCanPlay);
    return () => video.removeEventListener("canplay", onCanPlay);
  }, [reduceMotion]);

  const mediaClass =
    "size-full object-cover object-[54%_center] lg:object-center";

  if (reduceMotion) {
    return (
      <div data-hero-media className="absolute inset-0 size-full">
        <Image
          src={HOME_HERO_POSTER_SRC}
          alt={posterAlt}
          fill
          priority
          sizes="100vw"
          quality={75}
          className={mediaClass}
        />
      </div>
    );
  }

  return (
    <div
      data-hero-media
      className="absolute inset-0 size-full overflow-hidden [transform:translateZ(0)]"
    >
      <video
        ref={videoRef}
        className={`absolute inset-0 ${mediaClass}`}
        autoPlay
        muted
        loop
        playsInline
        preload="metadata"
        poster={HOME_HERO_POSTER_SRC}
        aria-hidden
        src={HOME_HERO_VIDEO_SRC}
      />
    </div>
  );
}
