"use client";

import { useRef } from "react";
import Link from "next/link";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { PlaceholderImage } from "@/components/ui/placeholder-image";
import { PRACTICES } from "./data";
import { photos } from "./photos";
import { useDesktopImages } from "./useDesktopImages";

if (typeof window !== "undefined") gsap.registerPlugin(ScrollTrigger);

function ImagePanel() {
  return <article id="explorare" data-exploration-panel="intro" className="relative isolate min-h-[540px] w-full shrink-0 overflow-hidden bg-[#24291e] text-white sm:min-h-[620px]">
    <PlaceholderImage src={photos.hero} tone="forest" alt="Lumină naturală pătrunde într-o peșteră" className="absolute inset-0 size-full" sizes="100vw" />
    <div className="absolute inset-0 bg-gradient-to-r from-[#171b16]/85 via-[#171b16]/40 to-transparent" />
    <div data-panel-content className="relative flex h-full flex-col justify-between gap-10 px-6 py-12 sm:px-12 lg:px-20">
      <div className="flex items-center gap-4 text-xs font-semibold uppercase tracking-[.2em] text-[#e0dfa9]"><span>02 / Locul tău în povestea noastră</span><span className="h-px w-16 shrink-0 bg-current" /></div>
      <div className="max-w-3xl">
        <h2 className="text-5xl font-semibold leading-[.95] tracking-[-.07em] sm:text-7xl">
          Povestea continuă.
          <br />
          <span className="font-display font-normal italic text-[#e0dfa9]">Fii parte din ea.</span>
        </h2>
        <div className="mt-7 max-w-lg space-y-4 text-base leading-8 text-white/85">
          <p>
            Din curiozitate, explorăm. Din pasiune, revenim. Din respect, protejăm. Alătură-te nouă și
            urmează-ți curiozitatea!
          </p>
        </div>
      </div>
      <span aria-hidden className="block min-h-[1.25rem] text-xs font-semibold uppercase tracking-[.18em] sm:min-h-[1.5rem]" />
    </div>
  </article>;
}

function PracticesPanel({ showExtraImages }: { showExtraImages: boolean }) {
  return <article data-practices-panel data-exploration-panel="practices" data-panel-content className="flex w-full shrink-0 flex-col justify-center bg-[#f5f3ed] px-5 py-20 text-[#282d23] sm:px-8 lg:px-14">
    <div data-practices-heading className="mb-9 flex items-end justify-between gap-6"><div><p className="text-xs font-bold uppercase tracking-[.2em] text-[#78805b]">Trei moduri de a fi împreună</p><h2 className="mt-4 max-w-[13ch] text-4xl font-semibold leading-[1] tracking-[-.06em] sm:text-6xl">De la primul pas la următoarea descoperire.</h2></div><span className="hidden text-5xl text-[#a8af81] sm:block" aria-hidden>↗</span></div>
    <div data-practices-grid className="grid gap-0 sm:gap-5 sm:grid-cols-3">{PRACTICES.map((practice, index) => <div key={practice.title} data-practices-card className="min-w-0 border-t border-[#cbd2bd] py-5 first:border-t-0 first:pt-0 sm:border-0 sm:py-0"><div data-practice-image className={`relative aspect-[16/10] overflow-hidden rounded-[1.4rem] sm:aspect-[4/3] ${index === 0 ? "" : "hidden sm:block"}`}>{index === 0 || showExtraImages ? <PlaceholderImage src={practice.imageSrc} tone="forest" alt={practice.alt} className="absolute inset-0 size-full" sizes="(min-width:640px) 33vw,100vw" /> : null}</div><div data-practice-title className={`${index === 0 ? "mt-4" : ""} flex items-baseline gap-3 sm:mt-4`}><span className="text-xs font-bold text-[#8e9768]">0{index + 1}</span><h3 className="text-xl font-semibold tracking-[-.04em] sm:text-2xl">{practice.title}</h3></div><p data-practice-copy className="mt-2 text-sm leading-6 text-[#5d655a] sm:text-[0.9375rem] sm:leading-7">{practice.paragraphs[0]}</p></div>)}</div>
  </article>;
}

function ValuesPanel() {
  return (
    <article
      data-exploration-panel="values"
      data-panel-content
      className="flex w-full shrink-0 flex-col justify-between bg-[#dce1c0] px-6 py-20 text-[#293322] sm:px-10 lg:px-16"
    >
      <p className="max-w-xl text-xs font-bold uppercase tracking-[.2em] text-[#68734e]">
        Dincolo de explorare: grijă și respect
      </p>
      <h2 className="my-10 max-w-[12ch] text-5xl font-semibold leading-[.97] tracking-[-.07em] sm:my-14 sm:text-7xl">
        Învățăm.
        <br />
        Explorăm.
        <br />
        <span className="font-display font-normal italic">Protejăm.</span>
      </h2>
      <div className="grid gap-5 border-t border-[#82906a]/50 pt-6 text-sm leading-7 sm:grid-cols-2 sm:gap-x-10 sm:gap-y-6">
        <p>Avem grijă unii de alții și punem siguranța echipei pe primul loc.</p>
        <p>Protejăm peșterile, formațiunile și viețuitoarele din subteran.</p>
        <p>Protejăm carstul și natura, în subteran și la suprafață.</p>
        <p>Respectăm oamenii și obiceiurile comunităților în care mergem.</p>
      </div>
    </article>
  );
}

function EndPanel() {
  return <article data-exploration-panel="end" className="relative isolate min-h-[520px] w-full shrink-0 overflow-hidden bg-[#423625] text-white sm:min-h-[620px]">
    <PlaceholderImage src={photos.heroCaveMouth} tone="forest" alt="Priveliște spre pădure din gura unei peșteri" className="absolute inset-0 size-full" sizes="100vw" />
    <div className="absolute inset-0 bg-gradient-to-r from-[#241d17]/85 via-[#241d17]/35 to-[#241d17]/15" />
    <div data-panel-content className="relative flex h-full flex-col justify-between px-6 py-12 sm:px-12 lg:px-20"><p className="text-xs font-bold uppercase tracking-[.2em] text-[#ece4b5]">Mai departe, împreună</p><div><h2 className="max-w-[11ch] text-5xl font-semibold leading-[.94] tracking-[-.07em] sm:text-7xl">Următoarea aventură începe aici.</h2><Link href="/contact" className="mt-8 inline-flex min-h-12 items-center rounded-full bg-white px-6 text-sm font-bold text-[#292c23] transition hover:bg-[#e6e7d0]">Scrie-ne <span aria-hidden className="ml-5">↗</span></Link></div><p className="text-sm text-white/80">Clubul de Speologie Cristal Oradea</p></div>
  </article>;
}

export function HorizontalImage() {
  const wrapperRef = useRef<HTMLElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const showExtraImages = useDesktopImages();

  useGSAP(() => {
    const wrapper = wrapperRef.current;
    const track = trackRef.current;
    if (!wrapper || !track) return;
    const practices = wrapper.querySelector<HTMLElement>("[data-practices-panel]");
    const heading = wrapper.querySelector<HTMLElement>("[data-practices-heading]");
    const cards = gsap.utils.toArray<HTMLElement>("[data-practices-card]", wrapper);
    if (!practices || !heading || !cards.length) return;
    const media = gsap.matchMedia();
    const refreshScroll = () => {
      requestAnimationFrame(() => ScrollTrigger.refresh());
    };

    media.add("(min-width: 1024px) and (min-height: 480px) and (prefers-reduced-motion: no-preference)", () => {
      const distance = () => Math.max(0, track.scrollWidth - track.parentElement!.clientWidth);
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
      gsap.timeline({
        scrollTrigger: {
          trigger: practices,
          containerAnimation: tween,
          start: "left 82%",
          once: true,
        },
      })
        .from(heading, {
          opacity: 0,
          x: -36,
          duration: 0.8,
          ease: "power3.out",
          clearProps: "opacity,transform",
        })
        .from(
          cards,
          {
            opacity: 0,
            y: 48,
            scale: 0.96,
            duration: 0.9,
            stagger: 0.14,
            ease: "power3.out",
            clearProps: "opacity,transform",
          },
          "-=0.45",
        );
      refreshScroll();
      return () => {
        tween.scrollTrigger?.kill();
        tween.kill();
        gsap.set(track, { clearProps: "transform,x" });
      };
    });
    media.add("(max-width: 1023px) and (prefers-reduced-motion: no-preference), (max-height: 479px) and (prefers-reduced-motion: no-preference)", () => {
      gsap.from(heading, {
        opacity: 0, y: 28, duration: 0.8, ease: "power3.out", clearProps: "opacity,transform",
        scrollTrigger: { trigger: heading, start: "top 86%", once: true },
      });
      cards.forEach((card) => {
        gsap.from(card, {
          opacity: 0, y: 38, scale: 0.97, duration: 0.85, ease: "power3.out", clearProps: "opacity,transform",
          scrollTrigger: { trigger: card, start: "top 86%", once: true },
        });
      });
    });
    wrapper.querySelectorAll("img").forEach((img) => {
      if (img.complete) {
        return;
      }
      img.addEventListener("load", refreshScroll, { once: true });
    });
    window.addEventListener("load", refreshScroll);
    refreshScroll();

    return () => {
      window.removeEventListener("load", refreshScroll);
      media.revert();
    };
  }, { scope: wrapperRef });

  return <section ref={wrapperRef} className="home-exploration relative w-full overflow-x-clip bg-[#f5f3ed]" aria-label="Explorare, inițiere și viața clubului">
    <div className="home-exploration-viewport @container top-0 w-full overflow-x-clip">
      <div ref={trackRef} className="home-exploration-track flex w-full flex-col">
        <ImagePanel /><PracticesPanel showExtraImages={showExtraImages} /><ValuesPanel /><EndPanel />
      </div>
    </div>
  </section>;
}
