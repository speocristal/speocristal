"use client";

import { useEffect, useState } from "react";
import { Dialog } from "@/components/ui/dialog";

type NoutateGalerieProps = {
  urls: string[];
  titlu: string;
};

function Lightbox({
  urls,
  titlu,
  index,
  onPrev,
  onNext,
}: {
  urls: string[];
  titlu: string;
  index: number;
  onPrev: () => void;
  onNext: () => void;
}) {
  const url = urls[index];
  const label = `${titlu} – imagine ${index + 1} din ${urls.length}`;

  return (
    <>
      <Dialog.Backdrop />
      <Dialog.Popup className="max-w-6xl p-3 sm:p-5">
        <div className="mb-3 flex items-center justify-between gap-3 px-1">
          <Dialog.Title className="text-base sm:text-lg">
            {index + 1} / {urls.length}
          </Dialog.Title>
          <Dialog.Close aria-label="Închide galeria">
            <span aria-hidden className="text-xl leading-none">
              ×
            </span>
          </Dialog.Close>
        </div>
        <Dialog.Description className="sr-only">{label}</Dialog.Description>
        <div className="overflow-hidden rounded-xl bg-ink-900/5">
          {/* eslint-disable-next-line @next/next/no-img-element -- dimensiuni necunoscute, storage */}
          <img
            src={url}
            alt={label}
            className="mx-auto max-h-[min(75vh,900px)] w-full object-contain"
          />
        </div>
        {urls.length > 1 ? (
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
        ) : null}
      </Dialog.Popup>
    </>
  );
}

export function NoutateGalerie({ urls, titlu }: NoutateGalerieProps) {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);

  const goPrev = () => {
    setActiveIndex((current) =>
      current === null ? null : (current - 1 + urls.length) % urls.length,
    );
  };

  const goNext = () => {
    setActiveIndex((current) =>
      current === null ? null : (current + 1) % urls.length,
    );
  };

  useEffect(() => {
    if (activeIndex === null) {
      return;
    }

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "ArrowLeft") {
        setActiveIndex((current) =>
          current === null ? null : (current - 1 + urls.length) % urls.length,
        );
      }
      if (event.key === "ArrowRight") {
        setActiveIndex((current) =>
          current === null ? null : (current + 1) % urls.length,
        );
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [activeIndex, urls.length]);

  if (urls.length === 0) {
    return null;
  }

  return (
    <section aria-labelledby="galerie" className="mt-14">
      <h2
        id="galerie"
        className="text-sm tracking-[0.18em] text-ink-500 uppercase"
      >
        Galerie foto
      </h2>
      <ul className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3">
        {urls.map((url, index) => (
          <li key={url} className="overflow-hidden rounded-xl bg-ink-900/5 shadow-card">
            <button
              type="button"
              onClick={() => setActiveIndex(index)}
              className="group block w-full overflow-hidden text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink-900 focus-visible:ring-offset-2 focus-visible:ring-offset-paper-100"
            >
              {/* eslint-disable-next-line @next/next/no-img-element -- dimensiuni necunoscute, storage */}
              <img
                src={url}
                alt={`${titlu} – imagine ${index + 1}`}
                loading="lazy"
                className="aspect-square size-full cursor-pointer object-cover transition-transform duration-500 group-hover:scale-[1.03]"
              />
            </button>
          </li>
        ))}
      </ul>

      <Dialog.Root
        open={activeIndex !== null}
        onOpenChange={(open) => {
          if (!open) {
            setActiveIndex(null);
          }
        }}
      >
        {activeIndex !== null ? (
          <Dialog.Portal>
            <Lightbox
              urls={urls}
              titlu={titlu}
              index={activeIndex}
              onPrev={goPrev}
              onNext={goNext}
            />
          </Dialog.Portal>
        ) : null}
      </Dialog.Root>
    </section>
  );
}
