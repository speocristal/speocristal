"use client";

import { useEffect, useState } from "react";
import { ArrowLeft, ArrowRight, Expand } from "lucide-react";
import { Dialog } from "@/components/ui/dialog";
import { InView } from "@/components/ui/in-view";
import { PlaceholderImage } from "@/components/ui/placeholder-image";
import { Container } from "./Container";
import { GALLERY } from "./data";
import type { GalleryImageProps } from "./types";

function Lightbox({
  image,
  onPrev,
  onNext,
}: {
  image: GalleryImageProps;
  onPrev: () => void;
  onNext: () => void;
}) {
  return (
    <>
      <Dialog.Backdrop className="bg-[#10180f]/90" />
      <Dialog.Popup className="max-w-6xl border-white/10 bg-[#293328] p-3 text-white sm:p-4">
        <div className="mb-3 flex items-center justify-between gap-3 px-1 sm:mb-4">
          <Dialog.Title className="font-sans text-base font-semibold tracking-[-.025em] text-white sm:text-xl">{image.label}</Dialog.Title>
          <Dialog.Close aria-label="Închide galeria" className="shrink-0 border-white/20 bg-white/10 text-white hover:bg-white/20 focus-visible:ring-white">
            <span aria-hidden className="text-xl leading-none">
              ×
            </span>
          </Dialog.Close>
        </div>
        <Dialog.Description className="sr-only">
          Imagine mărită din galerie. Folosește săgețile sau butoanele pentru a
          naviga.
        </Dialog.Description>
        <PlaceholderImage
          src={image.src}
          tone={image.tone}
          alt={image.alt}
          label={image.label}
          className="h-[55vh] w-full rounded-xl bg-[#10180f] sm:h-[65vh]"
          imageClassName="object-contain"
          sizes="90vw"
        />
        <div className="mt-3 flex items-center justify-between sm:mt-4">
          <button
            type="button"
            onClick={onPrev}
            className="inline-flex min-h-11 items-center gap-2 rounded-full border border-white/25 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-white/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
          >
            <ArrowLeft aria-hidden className="size-4" /> Anterior
          </button>
          <button
            type="button"
            onClick={onNext}
            className="inline-flex min-h-11 items-center gap-2 rounded-full border border-white/25 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-white/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
          >
            Următor <ArrowRight aria-hidden className="size-4" />
          </button>
        </div>
      </Dialog.Popup>
    </>
  );
}

export function Gallery() {
  const [activeId, setActiveId] = useState<string | null>(null);
  const [selectedIndex, setSelectedIndex] = useState(0);

  useEffect(() => {
    window.dispatchEvent(new CustomEvent("speocristal:home-deferred"));
  }, []);
  const activeIndex = GALLERY.findIndex((item) => item.id === activeId);
  const activeImage = activeIndex >= 0 ? GALLERY[activeIndex] : null;
  const selectedImage = GALLERY[selectedIndex];

  const selectImage = (index: number) => {
    setSelectedIndex((index + GALLERY.length) % GALLERY.length);
  };

  const goPrev = () => {
    const nextIndex = (activeIndex - 1 + GALLERY.length) % GALLERY.length;
    setActiveId(GALLERY[nextIndex].id);
    setSelectedIndex(nextIndex);
  };

  const goNext = () => {
    const nextIndex = (activeIndex + 1) % GALLERY.length;
    setActiveId(GALLERY[nextIndex].id);
    setSelectedIndex(nextIndex);
  };

  useEffect(() => {
    if (activeId === null) {
      return;
    }

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "ArrowLeft") {
        const currentIndex = GALLERY.findIndex((item) => item.id === activeId);
        const nextIndex = (currentIndex - 1 + GALLERY.length) % GALLERY.length;
        setActiveId(GALLERY[nextIndex].id);
        setSelectedIndex(nextIndex);
      }

      if (event.key === "ArrowRight") {
        const currentIndex = GALLERY.findIndex((item) => item.id === activeId);
        const nextIndex = (currentIndex + 1) % GALLERY.length;
        setActiveId(GALLERY[nextIndex].id);
        setSelectedIndex(nextIndex);
      }
    };

    window.addEventListener("keydown", onKeyDown);

    return () => window.removeEventListener("keydown", onKeyDown);
  }, [activeId]);

  return (
    <section
      id="galerie"
      className="scroll-mt-10 overflow-x-clip bg-[#f5f3ed] py-24 sm:py-32"
      aria-labelledby="galerie-heading"
    >
      <Container className="max-w-7xl">
        <div data-home-reveal className="mb-10 flex flex-col gap-5 border-b border-[#cbd2bd] pb-8 sm:mb-12 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="text-xs font-bold uppercase tracking-[.2em] text-[#78805b]">03 / Galerie</p>
            <h2 id="galerie-heading" className="mt-4 max-w-[13ch] text-4xl font-semibold leading-[1] tracking-[-.065em] text-[#282d23] sm:text-6xl lg:text-7xl">Fragmente din subteran<span className="text-[#8d9a70]">.</span></h2>
          </div>
          <p className="max-w-md text-base leading-7 text-[#667160] sm:leading-8">
            Ce dezvăluie lumina frontalelor noastre și oamenii alături de care mergem mai departe.
          </p>
        </div>

        <InView
          rootMargin="400px 0px"
          className="grid min-w-0 gap-4 lg:grid-cols-[minmax(0,1.7fr)_minmax(310px,.7fr)] lg:gap-5"
          placeholder={
            <div
              className="min-h-[440px] rounded-[1.75rem] bg-[#293328]/10 sm:min-h-[620px] lg:min-h-[700px]"
              aria-hidden
            />
          }
        >
          <button
            type="button"
            onClick={() => setActiveId(selectedImage.id)}
            aria-label={`Mărește imaginea: ${selectedImage.label}`}
            className="group relative block min-h-[440px] w-full overflow-hidden rounded-[1.75rem] bg-[#293328] text-left text-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#596348] sm:min-h-[620px] lg:min-h-[700px]"
          >
            <PlaceholderImage src={selectedImage.src} tone={selectedImage.tone} alt={selectedImage.alt} className="absolute inset-0 size-full" imageClassName="transition-transform duration-700 group-hover:scale-[1.035] motion-reduce:transition-none" sizes="(min-width: 1024px) 65vw, 100vw" />
            <span aria-hidden className="absolute inset-0 bg-gradient-to-t from-[#111910]/75 via-transparent to-[#111910]/20" />
            <span className="absolute left-5 top-5 rounded-full border border-white/35 bg-[#273023]/40 px-4 py-2 text-xs font-semibold uppercase tracking-[.13em] backdrop-blur-md sm:left-8 sm:top-8">{String(selectedIndex + 1).padStart(2, "0")} / {String(GALLERY.length).padStart(2, "0")}</span>
            <span className="absolute right-5 top-5 flex size-10 items-center justify-center rounded-full border border-white/35 bg-[#273023]/40 backdrop-blur-md sm:right-8 sm:top-8" aria-hidden><Expand className="size-4" /></span>
            <span className="absolute bottom-6 left-5 right-5 max-w-[16ch] text-3xl font-semibold leading-[1.04] tracking-[-.055em] sm:bottom-9 sm:left-9 sm:text-5xl">{selectedImage.label}</span>
          </button>

          <div data-home-reveal className="flex min-w-0 flex-col justify-between rounded-[1.75rem] bg-[#dce1c0] p-5 sm:p-8 lg:p-7">
            <div className="hidden lg:block">
              <p className="text-xs font-bold uppercase tracking-[.2em] text-[#667755]">Din interior</p>
              <h3 className="mt-4 max-w-[14ch] text-3xl font-semibold leading-[1.02] tracking-[-.055em] text-[#293322] xl:text-4xl">
                Alege o imagine și privește-o de aproape.
              </h3>
            </div>
            <div
              className="flex min-w-0 max-w-full gap-2 overflow-x-auto overscroll-x-contain p-0.5 pb-2 [-webkit-overflow-scrolling:touch] lg:grid lg:grid-cols-3 lg:overflow-visible lg:p-0 lg:pb-0"
              aria-label="Alege o fotografie"
            >
              {GALLERY.map((image, index) => (
                <button
                  key={image.id}
                  type="button"
                  onClick={() => selectImage(index)}
                  aria-label={`Afișează imaginea ${index + 1}: ${image.label}`}
                  aria-pressed={selectedIndex === index}
                  className={`relative size-20 shrink-0 overflow-hidden rounded-xl border-2 transition-[opacity,border-color] duration-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#293328] sm:size-24 lg:aspect-square lg:size-auto ${
                    selectedIndex === index
                      ? "border-[#293328] opacity-100"
                      : "border-transparent opacity-70 hover:opacity-100"
                  }`}
                >
                  <PlaceholderImage src={image.src} tone={image.tone} alt="" className="absolute inset-0 size-full" sizes="(min-width: 1024px) 120px, 96px" />
                </button>
              ))}
            </div>
            <div className="mt-6 hidden items-center justify-between border-t border-[#899874]/60 pt-5 lg:mt-8 lg:flex">
              <span className="text-xs font-bold uppercase tracking-[.15em] text-[#596c4c]">{String(selectedIndex + 1).padStart(2, "0")} <span className="text-[#8b9b78]">/</span> {String(GALLERY.length).padStart(2, "0")}</span>
              <div className="flex gap-2">
                <button type="button" onClick={() => selectImage(selectedIndex - 1)} aria-label="Fotografia anterioară" className="flex size-11 items-center justify-center rounded-full border border-[#899874] text-[#293322] transition hover:bg-[#293322] hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#293328]"><ArrowLeft className="size-4" /></button>
                <button type="button" onClick={() => selectImage(selectedIndex + 1)} aria-label="Fotografia următoare" className="flex size-11 items-center justify-center rounded-full bg-[#293322] text-white transition hover:bg-[#4d6047] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#293328]"><ArrowRight className="size-4" /></button>
              </div>
            </div>
          </div>
        </InView>

        <Dialog.Root
          open={activeId !== null}
          onOpenChange={(open) => {
            if (!open) {
              setActiveId(null);
            }
          }}
        >
          {activeImage ? (
            <Dialog.Portal>
              <Lightbox image={activeImage} onPrev={goPrev} onNext={goNext} />
            </Dialog.Portal>
          ) : null}
        </Dialog.Root>
      </Container>
    </section>
  );
}
