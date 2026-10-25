import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

/** Scroll orizontal — modul separat; pe mobile chunk-ul HorizontalImage nu include GSAP. */
export function bindHorizontalExplorationScroll(
  wrapper: HTMLElement,
  track: HTMLElement,
): () => void {
  const refreshScroll = () => {
    requestAnimationFrame(() => ScrollTrigger.refresh());
  };

  const media = gsap.matchMedia();
  media.add(
    "(min-width: 1024px) and (min-height: 480px) and (prefers-reduced-motion: no-preference)",
    () => {
      const distance = () =>
        Math.max(0, track.scrollWidth - (track.parentElement?.clientWidth ?? 0));
      const tween = gsap.to(track, {
        x: () => -distance(),
        ease: "none",
        scrollTrigger: {
          trigger: wrapper,
          start: "top top",
          end: "bottom bottom",
          scrub: true,
          invalidateOnRefresh: true,
        },
      });
      refreshScroll();
      return () => {
        tween.scrollTrigger?.kill();
        tween.kill();
        gsap.set(track, { clearProps: "transform,x" });
      };
    },
  );

  const onImgLoad = () => refreshScroll();
  wrapper.querySelectorAll("img").forEach((img) => {
    if (!img.complete) {
      img.addEventListener("load", onImgLoad, { once: true });
    }
  });
  const onWindowLoad = refreshScroll;
  window.addEventListener("load", onWindowLoad);
  refreshScroll();

  return () => {
    media.revert();
    window.removeEventListener("load", onWindowLoad);
  };
}
