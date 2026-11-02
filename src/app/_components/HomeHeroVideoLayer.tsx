"use client";

/**
 * Video hero pe toate ecranele. Posterul (LCP) e randat server-side în PublicHomeHero;
 * video-ul primește `src` abia după `load` + idle, ca să nu concureze cu LCP / TBT.
 * Telefon → variantă 720p (~2,6MB); desktop → 1080p (~5,5MB).
 */
import { useEffect, useRef, useState } from "react";
import {
  HOME_HERO_VIDEO_DESKTOP_PATH as VIDEO_DESKTOP,
  HOME_HERO_VIDEO_MOBILE_PATH as VIDEO_MOBILE,
} from "@/lib/home-hero-media";

type NetworkInformationLike = {
  saveData?: boolean;
  effectiveType?: string;
};

function shouldSkipVideo(): boolean {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return true;
  const conn = (navigator as Navigator & { connection?: NetworkInformationLike }).connection;
  if (conn?.saveData) return true;
  if (conn?.effectiveType && /(^|-)2g$/.test(conn.effectiveType)) return true;
  return false;
}

function pickSource(): string {
  return window.matchMedia("(min-width: 1024px)").matches ? VIDEO_DESKTOP : VIDEO_MOBILE;
}

/** Rulează după `load`, apoi la primul moment idle (fallback 1,2s). */
function afterLoadIdle(cb: () => void): () => void {
  let idleId: number | undefined;
  let timeoutId: ReturnType<typeof setTimeout> | undefined;
  let cancelled = false;

  const schedule = () => {
    if (cancelled) return;
    if (typeof window.requestIdleCallback === "function") {
      idleId = window.requestIdleCallback(() => cb(), { timeout: 1200 });
    } else {
      timeoutId = setTimeout(cb, 300);
    }
  };

  if (document.readyState === "complete") {
    schedule();
  } else {
    window.addEventListener("load", schedule, { once: true });
  }

  return () => {
    cancelled = true;
    window.removeEventListener("load", schedule);
    if (idleId !== undefined && typeof window.cancelIdleCallback === "function") {
      window.cancelIdleCallback(idleId);
    }
    if (timeoutId !== undefined) clearTimeout(timeoutId);
  };
}

function tryPlay(video: HTMLVideoElement) {
  video.muted = true;
  video.defaultMuted = true;
  void video.play().catch(() => {});
}

export function HomeHeroVideoLayer() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [src, setSrc] = useState<string | null>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (shouldSkipVideo()) return;
    return afterLoadIdle(() => setSrc(pickSource()));
  }, []);

  useEffect(() => {
    if (!src) return;
    const video = videoRef.current;
    if (!video) return;

    const onPlaying = () => setVisible(true);
    const onCanPlay = () => tryPlay(video);
    video.addEventListener("playing", onPlaying);
    video.addEventListener("canplay", onCanPlay);
    video.load();
    tryPlay(video);

    return () => {
      video.removeEventListener("playing", onPlaying);
      video.removeEventListener("canplay", onCanPlay);
    };
  }, [src]);

  if (!src) {
    return null;
  }

  return (
    <video
      ref={videoRef}
      data-hero-media
      className={`absolute inset-0 size-full object-cover object-[54%_center] transition-opacity duration-700 lg:object-center ${visible ? "opacity-100" : "opacity-0"}`}
      autoPlay
      muted
      loop
      playsInline
      disablePictureInPicture
      disableRemotePlayback
      preload="auto"
      aria-hidden
      src={src}
    />
  );
}
