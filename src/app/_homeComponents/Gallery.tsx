"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Dialog } from "@/components/ui/dialog";
import { PlaceholderImage } from "@/components/ui/placeholder-image";
import { Container } from "./Container";
import { DIVE_ITEMS, GALLERY } from "./data";
import { Reveal } from "./Reveal";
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
      <Dialog.Backdrop />
      <Dialog.Popup className="p-3 sm:p-4">
        <div className="mb-3 flex items-center justify-between gap-3 px-1">
          <Dialog.Title className="text-base sm:text-lg">{image.label}</Dialog.Title>
          <Dialog.Close aria-label="Închide galeria">
            <span aria-hidden className="text-xl leading-none">
              ×
            </span>
          </Dialog.Close>
        </div>
        <Dialog.Description className="sr-only">
          Imagine mărită din galeria de expediții. Folosește săgețile sau
          butoanele pentru a naviga.
        </Dialog.Description>
        <PlaceholderImage
          src={image.src}
          tone={image.tone}
          alt={image.alt}
          label={image.label}
          className="aspect-[16/10] w-full rounded-xl"
          sizes="90vw"
        />
        <div className="mt-3 flex items-center justify-between">
          <button
            type="button"
            onClick={onPrev}
            className="rounded-full border border-ink-900/15 px-4 py-2 text-sm text-ink-900 transition-colors hover:bg-paper-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink-900"
          >
            Anterior
          </button>
          <button
            type="button"
            onClick={onNext}
            className="rounded-full border border-ink-900/15 px-4 py-2 text-sm text-ink-900 transition-colors hover:bg-paper-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink-900"
          >
            Următor
          </button>
        </div>
      </Dialog.Popup>
    </>
  );
}

export function Gallery() {
  const [activeId, setActiveId] = useState<string | null>(null);
  const activeIndex = GALLERY.findIndex((item) => item.id === activeId);
  const activeImage = activeIndex >= 0 ? GALLERY[activeIndex] : null;

  const goPrev = () => {
    const nextIndex = (activeIndex - 1 + GALLERY.length) % GALLERY.length;
    setActiveId(GALLERY[nextIndex].id);
  };

  const goNext = () => {
    const nextIndex = (activeIndex + 1) % GALLERY.length;
    setActiveId(GALLERY[nextIndex].id);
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
      }

      if (event.key === "ArrowRight") {
        const currentIndex = GALLERY.findIndex((item) => item.id === activeId);
        const nextIndex = (currentIndex + 1) % GALLERY.length;
        setActiveId(GALLERY[nextIndex].id);
      }
    };

    window.addEventListener("keydown", onKeyDown);

    return () => window.removeEventListener("keydown", onKeyDown);
  }, [activeId]);

  return (
    <section
      id="galerie"
      className="scroll-mt-24 bg-paper-100 py-24 sm:py-36"
      aria-labelledby="galerie-heading"
    >
      <Container>
        <Reveal>
          <h2
            id="galerie-heading"
            className="mx-auto max-w-3xl text-center font-display text-4xl text-ink-900 sm:text-6xl"
          >
            Intră mai adânc în Cristal
          </h2>
          <p className="mx-auto mt-5 max-w-xl text-center text-base leading-8 text-ink-600">
            Parcurge fiecare secțiune și găsește ce cauți.
          </p>
        </Reveal>

        <div className="mt-14 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {DIVE_ITEMS.map((item, index) => (
            <Reveal key={item.title} delayMs={index * 60}>
              <Link
                href={item.href}
                className="group block overflow-hidden rounded-[1.5rem] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink-900 focus-visible:ring-offset-2 focus-visible:ring-offset-paper-100"
              >
                <PlaceholderImage
                  src={item.imageSrc}
                  tone="paper"
                  alt={item.alt}
                  className="aspect-[3/4] transition-transform duration-700 group-hover:scale-105 group-focus-visible:scale-105"
                  sizes="(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw"
                />
                <span className="mt-4 block font-display text-2xl text-ink-900">
                  {item.title}
                </span>
              </Link>
            </Reveal>
          ))}
        </div>

        <div className="mt-16 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-3">
          {GALLERY.map((image, index) => (
            <Reveal
              key={image.id}
              delayMs={index * 40}
              className={index === 0 ? "col-span-2 lg:col-span-1" : undefined}
            >
              <button
                type="button"
                onClick={() => setActiveId(image.id)}
                className="block w-full overflow-hidden rounded-[1.25rem] text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink-900 focus-visible:ring-offset-2 focus-visible:ring-offset-paper-100"
              >
                <PlaceholderImage
                  src={image.src}
                  tone={image.tone}
                  alt={image.alt}
                  label={image.label}
                  className="aspect-[4/3]"
                  sizes="(min-width: 1024px) 33vw, 50vw"
                />
              </button>
            </Reveal>
          ))}
        </div>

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
