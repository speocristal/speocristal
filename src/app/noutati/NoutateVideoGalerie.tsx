"use client";

import { useEffect, useState } from "react";
import { Dialog } from "@/components/ui/dialog";
import { youtubeEmbedUrl, youtubeThumbnailUrl } from "@/lib/youtube";
import { cn } from "@/lib/utils";

type NoutateVideoGalerieProps = {
  videoIds: string[];
  titlu: string;
  showTitle?: boolean;
  className?: string;
};

function VideoLightbox({
  videoIds,
  titlu,
  index,
  onPrev,
  onNext,
}: {
  videoIds: string[];
  titlu: string;
  index: number;
  onPrev: () => void;
  onNext: () => void;
}) {
  const id = videoIds[index];
  const label = `${titlu} – video ${index + 1} din ${videoIds.length}`;

  return (
    <>
      <Dialog.Backdrop />
      <Dialog.Popup className="max-w-5xl p-3 sm:p-5">
        <div className="mb-3 flex items-center justify-between gap-3 px-1">
          <Dialog.Title className="text-base sm:text-lg">
            {index + 1} / {videoIds.length}
          </Dialog.Title>
          <Dialog.Close aria-label="Închide videoul">
            <span aria-hidden className="text-xl leading-none">
              ×
            </span>
          </Dialog.Close>
        </div>
        <Dialog.Description className="sr-only">{label}</Dialog.Description>
        <div className="overflow-hidden rounded-xl bg-ink-900 shadow-card">
          <div className="relative aspect-video w-full">
            <iframe
              key={id}
              src={youtubeEmbedUrl(id, true)}
              title={label}
              className="absolute inset-0 size-full border-0"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
              referrerPolicy="strict-origin-when-cross-origin"
              allowFullScreen
            />
          </div>
        </div>
        {videoIds.length > 1 ? (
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

export function NoutateVideoGalerie({
  videoIds,
  titlu,
  showTitle = true,
  className,
}: NoutateVideoGalerieProps) {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);

  const goPrev = () => {
    setActiveIndex((current) =>
      current === null ? null : (current - 1 + videoIds.length) % videoIds.length,
    );
  };

  const goNext = () => {
    setActiveIndex((current) =>
      current === null ? null : (current + 1) % videoIds.length,
    );
  };

  useEffect(() => {
    if (activeIndex === null) {
      return;
    }

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "ArrowLeft") {
        setActiveIndex((current) =>
          current === null ? null : (current - 1 + videoIds.length) % videoIds.length,
        );
      }
      if (event.key === "ArrowRight") {
        setActiveIndex((current) =>
          current === null ? null : (current + 1) % videoIds.length,
        );
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [activeIndex, videoIds.length]);

  if (videoIds.length === 0) {
    return null;
  }

  return (
    <section
      aria-labelledby={showTitle ? "galerie-video" : undefined}
      className={cn(showTitle ? "mt-14" : undefined, className)}
    >
      {showTitle ? (
        <h2
          id="galerie-video"
          className="text-sm tracking-[0.18em] text-ink-500 uppercase"
        >
          Galerie video
        </h2>
      ) : null}
      <ul className={cn("grid grid-cols-1 gap-3 sm:grid-cols-2", showTitle ? "mt-5" : undefined)}>
        {videoIds.map((id, index) => (
          <li key={id} className="overflow-hidden rounded-xl bg-ink-900/5 shadow-card">
            <button
              type="button"
              onClick={() => setActiveIndex(index)}
              className="group relative block w-full overflow-hidden text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink-900 focus-visible:ring-offset-2 focus-visible:ring-offset-paper-100"
            >
              {/* eslint-disable-next-line @next/next/no-img-element -- thumbnail YouTube */}
              <img
                src={youtubeThumbnailUrl(id)}
                alt={`${titlu} – video ${index + 1}`}
                loading="lazy"
                className="aspect-video size-full cursor-pointer object-cover transition-transform duration-500 group-hover:scale-[1.02]"
              />
              <span
                aria-hidden
                className="pointer-events-none absolute inset-0 flex items-center justify-center bg-ink-900/25 transition-colors group-hover:bg-ink-900/35"
              >
                <span className="flex size-14 items-center justify-center rounded-full bg-paper-100/95 text-ink-900 shadow-card sm:size-16">
                  <svg viewBox="0 0 24 24" className="ml-1 size-7 fill-current sm:size-8" aria-hidden>
                    <path d="M8 5v14l11-7z" />
                  </svg>
                </span>
              </span>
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
            <VideoLightbox
              videoIds={videoIds}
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
