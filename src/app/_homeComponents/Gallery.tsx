"use client";

import { useEffect, useState } from "react";
import { Dialog } from "@/components/ui/dialog";
import { PlaceholderImage } from "@/components/ui/placeholder-image";
import { Container } from "./Container";
import { GALLERY } from "./data";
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
          Imagine mărită din galerie. Folosește săgețile sau butoanele pentru a
          naviga.
        </Dialog.Description>
        <PlaceholderImage
          src={image.src}
          tone={image.tone}
          alt={image.alt}
          label={image.label}
          className="aspect-[16/10] w-full rounded-md"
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
      className="scroll-mt-10 bg-[#f5f3ed] px-1 py-24 sm:py-32"
      aria-labelledby="galerie-heading"
    >
      <Container>
        <Reveal>
          <div data-home-reveal>
          <p className="mb-4 text-center text-xs font-bold uppercase tracking-[.2em] text-[#78805b]">03 / Momente din explorare</p>
          <h2
            id="galerie-heading"
            className="text-center text-5xl font-semibold tracking-[-.065em] text-[#282d23] sm:text-7xl"
          >
            Galerie
          </h2>
          <p className="mx-auto mt-4 max-w-xl text-center text-base leading-7 text-ink-600">
            O privire spre locurile și momentele care ne aduc împreună.
          </p>
          </div>
        </Reveal>

        <div className="mt-12 grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-3">
          {GALLERY.map((image, index) => (
            <Reveal key={image.id} delayMs={index * 40}>
              <button
                data-home-reveal="photo"
                type="button"
                onClick={() => setActiveId(image.id)}
                className="group block w-full overflow-hidden rounded-[1.3rem] text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#68734e] focus-visible:ring-offset-2 focus-visible:ring-offset-[#f5f3ed] sm:rounded-[1.75rem]"
              >
                <PlaceholderImage
                  src={image.src}
                  tone={image.tone}
                  alt={image.alt}
                  label={image.label}
                  className="aspect-[4/3] transition-transform duration-500 group-hover:scale-[1.04]"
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
