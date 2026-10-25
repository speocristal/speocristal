"use client";

/** Video hero doar desktop — posterul LCP e randat server-side în PublicHomeHero. */
import { useEffect, useRef, useState, useSyncExternalStore } from "react";

const HOME_HERO_VIDEO_SRC = "/media/home-hero.mp4";

function subscribeDesktopVideo(onChange: () => void) {
  const media = window.matchMedia(
    "(min-width: 1024px) and (prefers-reduced-motion: no-preference)",
  );
  media.addEventListener("change", onChange);
  return () => media.removeEventListener("change", onChange);
}

function getDesktopVideo() {
  return window.matchMedia(
    "(min-width: 1024px) and (prefers-reduced-motion: no-preference)",
  ).matches;
}

function tryPlay(video: HTMLVideoElement) {
  video.muted = true;
  video.defaultMuted = true;
  void video.play().catch(() => {});
}

export function HomeHeroVideoLayer() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [visible, setVisible] = useState(false);

  const enableVideo = useSyncExternalStore(
    subscribeDesktopVideo,
    getDesktopVideo,
    () => false,
  );

  useEffect(() => {
    if (!enableVideo) return;
    const video = videoRef.current;
    if (!video) return;

    tryPlay(video);
    const onPlaying = () => setVisible(true);
    const onCanPlay = () => tryPlay(video);
    video.addEventListener("playing", onPlaying);
    video.addEventListener("canplay", onCanPlay);
    return () => {
      video.removeEventListener("playing", onPlaying);
      video.removeEventListener("canplay", onCanPlay);
    };
  }, [enableVideo]);

  if (!enableVideo) {
    return null;
  }

  const mediaClass =
    "size-full object-cover object-[54%_center] lg:object-center";

  return (
    <video
      ref={videoRef}
      data-hero-media
      className={`absolute inset-0 transition-opacity duration-700 ${visible ? "opacity-100" : "opacity-0"} ${mediaClass}`}
      autoPlay
      muted
      loop
      playsInline
      preload="none"
      aria-hidden
      src={HOME_HERO_VIDEO_SRC}
    />
  );
}
