"use client";

/** Fundal hero: Mixkit #45321 — video pe desktop; poster optimizat pe mobile (LCP). */
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import Image from "next/image";

const HOME_HERO_VIDEO_SRC = "/media/home-hero.mp4";
const HOME_HERO_POSTER_SRC = "/media/home-hero-poster.jpg";

type HomeHeroBackgroundProps = {
  posterAlt: string;
};

function subscribeMediaQuery(query: string, onChange: () => void) {
  const media = window.matchMedia(query);
  media.addEventListener("change", onChange);
  return () => media.removeEventListener("change", onChange);
}

function subscribeReducedMotion(onChange: () => void) {
  return subscribeMediaQuery("(prefers-reduced-motion: reduce)", onChange);
}

function getReducedMotion() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/** Mobile / touch — fără descărcare MP4 (~1 MB), doar poster (LCP). */
function subscribeMobilePosterOnly(onChange: () => void) {
  return subscribeMediaQuery("(max-width: 1023px), (hover: none) and (pointer: coarse)", onChange);
}

function getMobilePosterOnly() {
  return window.matchMedia("(max-width: 1023px), (hover: none) and (pointer: coarse)").matches;
}

function tryPlay(video: HTMLVideoElement) {
  video.muted = true;
  video.defaultMuted = true;
  const playPromise = video.play();
  if (playPromise !== undefined) {
    playPromise.catch(() => {
      /* iOS uneori refuză până la interacțiune */
    });
  }
}

export function HomeHeroBackground({ posterAlt }: HomeHeroBackgroundProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [videoVisible, setVideoVisible] = useState(false);

  const reduceMotion = useSyncExternalStore(
    subscribeReducedMotion,
    getReducedMotion,
    () => true,
  );

  const mobilePosterOnly = useSyncExternalStore(
    subscribeMobilePosterOnly,
    getMobilePosterOnly,
    () => true,
  );

  const showVideo = !reduceMotion && !mobilePosterOnly;

  useEffect(() => {
    if (!showVideo) return;
    const video = videoRef.current;
    if (!video) return;

    tryPlay(video);

    const onPlaying = () => setVideoVisible(true);
    const onCanPlay = () => tryPlay(video);

    video.addEventListener("playing", onPlaying);
    video.addEventListener("canplay", onCanPlay);
    return () => {
      video.removeEventListener("playing", onPlaying);
      video.removeEventListener("canplay", onCanPlay);
    };
  }, [showVideo]);

  const mediaClass =
    "size-full object-cover object-[54%_center] lg:object-center";

  return (
    <div
      data-hero-media
      className="absolute inset-0 size-full overflow-hidden bg-[#172019] [transform:translateZ(0)]"
    >
      <Image
        src={HOME_HERO_POSTER_SRC}
        alt={posterAlt}
        fill
        priority
        fetchPriority="high"
        sizes="100vw"
        quality={72}
        className={mediaClass}
      />
      {showVideo ? (
        <video
          ref={videoRef}
          className={`absolute inset-0 transition-opacity duration-700 ${videoVisible ? "opacity-100" : "opacity-0"} ${mediaClass}`}
          autoPlay
          muted
          loop
          playsInline
          preload="none"
          poster={HOME_HERO_POSTER_SRC}
          aria-hidden
          src={HOME_HERO_VIDEO_SRC}
        />
      ) : null}
    </div>
  );
}
