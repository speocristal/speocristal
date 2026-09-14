"use client";

import { useRef, type CSSProperties } from "react";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { PlaceholderImage } from "@/components/ui/placeholder-image";
import { FEATURES, OUTDOOR_BENEFITS, PRACTICES } from "./data";
import {
  CalmIcon,
  EyeIcon,
  GearIcon,
  GuidesIcon,
  HealthIcon,
  NatureIcon,
  SafetyIcon,
  SleepIcon,
  SmoothIcon,
  SunIcon,
} from "./icons";
import { photos } from "./photos";
import type { FeatureItemProps, OutdoorBenefitProps } from "./types";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

const FEATURE_ICONS: Record<FeatureItemProps["icon"], typeof SmoothIcon> = {
  smooth: SmoothIcon,
  calm: CalmIcon,
  health: HealthIcon,
};

const OUTDOOR_ICONS: Record<OutdoorBenefitProps["icon"], typeof EyeIcon> = {
  eye: EyeIcon,
  sun: SunIcon,
  sleep: SleepIcon,
};

const KIT_ICONS = [
  SafetyIcon,
  GearIcon,
  GuidesIcon,
  NatureIcon,
  SmoothIcon,
  CalmIcon,
  HealthIcon,
  EyeIcon,
  SunIcon,
];

const PANEL_WIDTHS = [100, 100, 50, 50, 40, 120, 100] as const;
const TRACK_HEIGHT_VH = PANEL_WIDTHS.reduce(
  (sum, width, index) => sum + width + (index === 0 ? 0 : 20),
  0,
);

function WakeUpPanel() {
  return (
    <article className="relative w-full shrink-0 max-lg:min-h-[78vh] lg:h-full lg:w-[100cqw]">
      <div className="h-full px-5 py-5 sm:px-6 lg:px-8 lg:py-6">
        <div className="relative isolate h-[70vh] overflow-hidden rounded-[1.5rem] text-white lg:h-full lg:rounded-[2rem]">
          <PlaceholderImage
            src={photos.caveDim}
            tone="navy"
            alt="Galerie de peșteră, în lumină joasă"
            className="absolute inset-0 size-full"
            sizes="100vw"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-ink-900/70 via-ink-900/25 to-ink-900/20" />
          <div className="relative flex h-full flex-col justify-between gap-8 p-6 sm:p-10 lg:flex-row lg:items-end lg:p-12 xl:gap-x-[4em]">
            <h2 className="max-w-[14em] font-display text-4xl font-light leading-[1.05] tracking-[-0.04em] sm:text-5xl lg:text-[3.25rem]">
              Primul ritm de hârtie,{" "}
              <span className="whitespace-nowrap">la viteza</span>
              <br />
              <span className="italic">terenului</span>
            </h2>
            <div className="hidden max-w-[20em] grid-cols-1 gap-6 lg:grid">
              {FEATURES.map((item) => {
                const Icon = FEATURE_ICONS[item.icon];

                return (
                  <div key={item.title} className="max-w-[11em]">
                    <Icon className="size-7 text-white" />
                    <h3 className="mt-2 font-display text-xl">{item.title}</h3>
                    <p className="mt-1.5 text-sm leading-6 text-white/80">
                      {item.description}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
        <div className="mt-10 grid gap-8 px-1 text-ink-900 lg:hidden">
          {FEATURES.map((item) => {
            const Icon = FEATURE_ICONS[item.icon];

            return (
              <div key={`mobile-${item.title}`}>
                <Icon />
                <h3 className="mt-3 font-display text-2xl">{item.title}</h3>
                <p className="mt-2 max-w-sm text-sm leading-7 text-ink-600">
                  {item.description}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </article>
  );
}

function PracticesPanel() {
  return (
    <article
      id="despre"
      className="flex w-full shrink-0 flex-col px-5 py-10 sm:px-8 lg:h-full lg:w-[100cqw] lg:px-10 lg:py-6"
    >
      <div className="grid shrink-0 items-end gap-6 lg:grid-cols-3 lg:gap-8">
        <h2 className="font-display text-3xl font-light leading-[1.08] tracking-[-0.04em] text-ink-900 sm:text-4xl lg:col-span-2 lg:text-5xl">
          Un spațiu fără distrageri pentru învățare și explorare
        </h2>
        <div className="lg:max-w-[20em]">
          <p className="text-sm font-medium tracking-[0.16em] text-ink-500 uppercase">
            Ritmul de hârtie
          </p>
          <p className="mt-2 text-sm leading-6 text-ink-600">
            Arată și se simte ca hârtia, dar se mișcă în ritmul tău. Intrăm,
            cartăm și revenim fără compromisul grabei.
          </p>
        </div>
      </div>
      <div className="mt-8 grid min-h-0 flex-1 grid-cols-1 gap-6 sm:grid-cols-3 lg:mt-6 lg:gap-6">
        {PRACTICES.map((practice) => (
          <div key={practice.title} className="flex min-h-0 min-w-0 flex-col">
            <PlaceholderImage
              src={practice.imageSrc}
              tone="paper"
              alt={practice.alt}
              label={practice.imageLabel}
              className="min-h-0 w-full flex-1 rounded-[1.5rem] max-lg:aspect-[4/5]"
              sizes="(min-width: 1024px) 30vw, (min-width: 640px) 50vw, 100vw"
            />
            <h3 className="mt-4 shrink-0 font-display text-2xl text-ink-900">
              {practice.title}
            </h3>
            <p className="mt-1.5 shrink-0 max-w-xs text-sm leading-6 text-ink-600">
              {practice.description}
            </p>
          </div>
        ))}
      </div>
    </article>
  );
}

function KitPanel() {
  return (
    <article className="flex w-full shrink-0 flex-col items-center justify-center px-5 py-16 sm:px-8 lg:h-full lg:w-[50cqw] lg:items-start lg:px-10 lg:py-6">
      <h2 className="max-w-[12em] text-center font-display text-4xl font-light leading-[1.05] tracking-[-0.04em] text-ink-900 sm:text-5xl lg:text-left">
        Cu tot ce îți trebuie pe teren
      </h2>
      <p className="mt-6 max-w-[22em] text-center text-base leading-8 text-ink-600 lg:text-left">
        Echipament, protocol și oameni — fără zgomotul care te scoate din
        peșteră.
      </p>
      <div className="mx-auto mt-10 grid w-full max-w-[12em] grid-cols-3 gap-2 sm:mt-14 sm:max-w-[16.3em] sm:gap-4 lg:mx-0">
        {KIT_ICONS.map((Icon, index) => (
          <div
            key={index}
            className="flex aspect-square items-center justify-center rounded-2xl bg-paper-200 text-ink-800 shadow-[0_10px_24px_-18px_rgb(24_25_15_/_0.35)]"
          >
            <Icon className="size-8" />
          </div>
        ))}
      </div>
    </article>
  );
}

function SidePhotoPanel() {
  return (
    <article className="w-full shrink-0 px-5 py-6 sm:px-6 lg:h-full lg:w-[50cqw] lg:px-0 lg:py-6">
      <PlaceholderImage
        src={photos.heroCaveMouth}
        tone="forest"
        alt="Priveliște spre o pădure, văzută din gura unei peșteri"
        className="h-[70vh] rounded-[1.5rem] lg:h-full lg:rounded-[1.5rem]"
        sizes="(min-width: 1024px) 50vw, 100vw"
      />
    </article>
  );
}

function VisionPanel() {
  return (
    <article className="flex w-full shrink-0 flex-col items-center justify-center gap-10 px-5 py-16 sm:px-8 lg:h-full lg:w-[40cqw] lg:gap-10 lg:px-10 lg:py-6">
      <PlaceholderImage
        src={photos.mossyForest}
        tone="forest"
        alt="Pădure cu mușchi, în lumină filtrată"
        className="aspect-square w-[min(80%,18rem)] rounded-full lg:w-[min(70%,16rem)]"
        sizes="40vw"
      />
      <p className="max-w-[20em] text-center font-display text-xl font-light leading-snug text-ink-900 sm:text-2xl">
        Viziunea Cristal e un club mai sănătos, mai uman, care respectă atenția,
        corpul și libertatea de a fi pe teren.
      </p>
    </article>
  );
}

function OutdoorPanel() {
  return (
    <article className="relative w-full shrink-0 overflow-hidden text-white max-lg:min-h-[36rem] lg:h-full lg:w-[120cqw] lg:rounded-[1.5rem]">
      <PlaceholderImage
        src={photos.fogMountains}
        tone="mist"
        alt="Creste de munte în ceață, sub un cer deschis"
        className="absolute inset-0 size-full"
        sizes="(min-width: 1024px) 120vw, 100vw"
      />
      <div className="absolute inset-0 bg-ink-900/35" />
      <div className="relative flex h-full flex-col justify-between gap-10 px-5 py-16 sm:px-10 lg:flex-row lg:items-end lg:px-16 lg:py-12">
        <div>
          <p className="text-sm tracking-[0.18em] text-white/80 uppercase">
            Speologie în aer liber
          </p>
          <h2 className="mt-3 font-display text-4xl font-light leading-[1.05] tracking-[-0.04em] sm:text-5xl lg:text-6xl">
            e un club pe care îl poți{" "}
            <span className="italic">trăi afară</span>
          </h2>
        </div>
        <p className="max-w-[22em] text-base leading-8 text-white/85">
          Citești harta în plină zi, cu soarele ca lanternă. Cristal se aprinde
          frumos în pădure, fără reflexii care te scot din ritm — poți ieși
          oricând.
        </p>
      </div>
    </article>
  );
}

function OutdoorFeaturesPanel() {
  return (
    <article
      id="echipa"
      className="flex w-full shrink-0 flex-col gap-10 px-5 py-16 sm:px-8 lg:h-full lg:w-[100cqw] lg:flex-col-reverse lg:justify-between lg:gap-8 lg:px-10 lg:py-6"
    >
      <div className="grid shrink-0 gap-10 sm:grid-cols-3 lg:gap-12">
        {OUTDOOR_BENEFITS.map((item) => {
          const Icon = OUTDOOR_ICONS[item.icon];

          return (
            <div key={item.title} className="lg:max-w-[12em]">
              <Icon className="size-8" />
              <h3 className="mt-3 font-display text-xl text-ink-900">
                {item.title}
              </h3>
              <p className="mt-2 text-sm leading-6 text-ink-600">
                {item.description}
              </p>
            </div>
          );
        })}
      </div>
      <PlaceholderImage
        src={photos.wildflowers}
        tone="paper"
        alt="Câmp de lalele în lumină de zi"
        className="min-h-0 flex-1 rounded-[1.5rem] max-lg:h-[70vh] lg:rounded-[1.5rem]"
        sizes="(min-width: 1024px) 100vw, 100vw"
      />
    </article>
  );
}

export function HorizontalImage() {
  const wrapperRef = useRef<HTMLElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const wrapper = wrapperRef.current;
      const track = trackRef.current;

      if (!wrapper || !track) {
        return;
      }

      const media = gsap.matchMedia();

      media.add(
        "(min-width: 1024px) and (prefers-reduced-motion: no-preference)",
        () => {
          const distance = () =>
            Math.max(0, track.scrollWidth - track.parentElement!.clientWidth);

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

          requestAnimationFrame(() => {
            ScrollTrigger.refresh();
          });

          return () => {
            tween.scrollTrigger?.kill();
            tween.kill();
            gsap.set(track, { clearProps: "transform,x" });
          };
        },
      );

      return () => media.revert();
    },
    { scope: wrapperRef },
  );

  return (
    <section
      ref={wrapperRef}
      className="relative w-full bg-paper-100 motion-safe:lg:h-[var(--h-track)]"
      style={{ "--h-track": `${TRACK_HEIGHT_VH}vh` } as CSSProperties}
      aria-label="Secțiuni orizontale"
    >
      <div className="@container top-0 w-full overflow-hidden motion-safe:lg:sticky motion-safe:lg:h-svh">
        <div
          ref={trackRef}
          className="flex w-full flex-col gap-y-16 will-change-transform motion-reduce:lg:gap-y-[20vh] motion-safe:lg:absolute motion-safe:lg:inset-x-0 motion-safe:lg:bottom-0 motion-safe:lg:top-20 motion-safe:lg:w-max motion-safe:lg:flex-row motion-safe:lg:items-stretch motion-safe:lg:gap-x-[20cqw] motion-safe:lg:gap-y-0 lg:[&>*]:grow-0 lg:[&>*]:shrink-0"
        >
          <WakeUpPanel />
          <PracticesPanel />
          <KitPanel />
          <SidePhotoPanel />
          <VisionPanel />
          <OutdoorPanel />
          <OutdoorFeaturesPanel />
        </div>
      </div>
    </section>
  );
}
