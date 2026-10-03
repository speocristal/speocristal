"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import Lenis from "lenis";
import { ReactLenis } from "lenis/react";
import type { LenisRef } from "lenis/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { prefersNativeScroll } from "@/lib/native-scroll-paths";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
  gsap.config({ nullTargetWarn: false });
}

type SmoothScrollProps = {
  children: React.ReactNode;
};

export function SmoothScroll({ children }: SmoothScrollProps) {
  const pathname = usePathname();
  const nativeScroll = prefersNativeScroll(pathname);
  const lenisRef = useRef<LenisRef>(null);

  useEffect(() => {
    if (nativeScroll) {
      return;
    }
    let cancelled = false;
    let ticker: ((time: number) => void) | undefined;
    let onScroll: (() => void) | undefined;
    let lenis: Lenis | undefined;

    const setup = () => {
      if (cancelled) {
        return;
      }

      lenis = lenisRef.current?.lenis;

      if (!lenis) {
        requestAnimationFrame(setup);
        return;
      }

      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        return;
      }

      const scroller = document.documentElement;

      ScrollTrigger.scrollerProxy(scroller, {
        scrollTop(value) {
          if (arguments.length && lenis && typeof value === "number") {
            lenis.scrollTo(value, { immediate: true });
          }
          return lenis?.animatedScroll ?? scroller.scrollTop;
        },
        getBoundingClientRect() {
          return {
            top: 0,
            left: 0,
            width: window.innerWidth,
            height: window.innerHeight,
          };
        },
        pinType: scroller.style.transform ? "transform" : "fixed",
      });

      onScroll = () => {
        ScrollTrigger.update();
      };

      lenis.on("scroll", onScroll);

      ticker = (time: number) => {
        lenis?.raf(time * 1000);
      };

      gsap.ticker.add(ticker);
      gsap.ticker.lagSmoothing(0);

      ScrollTrigger.defaults({ scroller });
      ScrollTrigger.refresh();
    };

    setup();

    return () => {
      cancelled = true;

      if (lenis && onScroll) {
        lenis.off("scroll", onScroll);
      }

      if (ticker) {
        gsap.ticker.remove(ticker);
      }

      ScrollTrigger.scrollerProxy(document.documentElement, {});
      ScrollTrigger.defaults({ scroller: window });
    };
  }, [nativeScroll]);

  if (nativeScroll) {
    return children;
  }

  return (
    <ReactLenis
      root
      ref={lenisRef}
      options={{
        autoRaf: false,
        lerp: 0.09,
        smoothWheel: true,
        anchors: true,
      }}
    >
      {children}
    </ReactLenis>
  );
}
