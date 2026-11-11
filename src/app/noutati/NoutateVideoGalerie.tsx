"use client";

import { useEffect, useMemo, useState } from "react";
import { Dialog } from "@/components/ui/dialog";
import { type GalerieVideoItem, galerieVideoFromDb } from "@/lib/galerie-video";
import { cn } from "@/lib/utils";
import { youtubeEmbedUrl, youtubeThumbnailUrl } from "@/lib/youtube";

type NoutateVideoGalerieProps = {
  /** @deprecated Folosește `videos`. */
  videoIds?: string[];
  videos?: GalerieVideoItem[] | unknown;
  titlu: string;
  showTitle?: boolean;
  className?: string;
};

function VideoLightbox({
  items,
  titlu,
  index,
  onPrev,
  onNext,
}: {
  items: GalerieVideoItem[];
  titlu: string;
  index: number;
  onPrev: () => void;
  onNext: () => void;
}) {
  const item = items[index]!;
  const label = `${titlu} – video ${index + 1} din ${items.length}`;

  return (
    <>
      <Dialog.Backdrop />
      <Dialog.Popup className="inset-0 flex h-dvh w-full max-w-none translate-x-0 translate-y-0 flex-col rounded-none border-0 p-3 sm:inset-auto sm:top-1/2 sm:left-1/2 sm:h-auto sm:w-[calc(100%-1.5rem)] sm:max-w-5xl sm:-translate-x-1/2 sm:-translate-y-1/2 sm:rounded-2xl sm:border sm:p-5">
        <div className="mb-3 flex shrink-0 items-center justify-between gap-3 px-1">
          <Dialog.Title className="text-base sm:text-lg">
            {index + 1} / {items.length}
          </Dialog.Title>
          <Dialog.Close aria-label="Închide videoul">
            <span aria-hidden className="text-xl leading-none">
              ×
            </span>
          </Dialog.Close>
        </div>
        <Dialog.Description className="sr-only">{label}</Dialog.Description>
        {item.descriere ? (
          <p className="mb-3 px-1 text-sm leading-relaxed text-ink-700">{item.descriere}</p>
        ) : null}
        <div className="my-auto w-full overflow-hidden rounded-xl bg-ink-900 shadow-card sm:my-0">
          <div className="relative aspect-video w-full">
            <iframe
              key={item.id}
              src={youtubeEmbedUrl(item.id, true)}
              title={label}
              className="absolute inset-0 size-full border-0"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
              referrerPolicy="strict-origin-when-cross-origin"
              allowFullScreen
            />
          </div>
        </div>
        {items.length > 1 ? (
          <div className="mt-3 flex shrink-0 items-center justify-between">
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
  videos,
  titlu,
  showTitle = true,
  className,
}: NoutateVideoGalerieProps) {
  const items = useMemo(() => {
    if (videos !== undefined) {
      return galerieVideoFromDb(videos);
    }
    return (videoIds ?? []).map((id) => ({ id, descriere: "" }));
  }, [videoIds, videos]);

  const [activeIndex, setActiveIndex] = useState<number | null>(null);

  const goPrev = () => {
    setActiveIndex((current) =>
      current === null ? null : (current - 1 + items.length) % items.length,
    );
  };

  const goNext = () => {
    setActiveIndex((current) =>
      current === null ? null : (current + 1) % items.length,
    );
  };

  useEffect(() => {
    if (activeIndex === null) {
      return;
    }

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "ArrowLeft") {
        setActiveIndex((current) =>
          current === null ? null : (current - 1 + items.length) % items.length,
        );
      }
      if (event.key === "ArrowRight") {
        setActiveIndex((current) =>
          current === null ? null : (current + 1) % items.length,
        );
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [activeIndex, items.length]);

  if (items.length === 0) {
    return null;
  }

  return (
    <section
      id="galerie-video"
      aria-labelledby={showTitle ? "galerie-video-heading" : undefined}
      aria-label={showTitle ? undefined : "Galerie video"}
      className={cn("scroll-mt-28", showTitle ? "mt-14" : undefined, className)}
    >
      {showTitle ? (
        <h2
          id="galerie-video-heading"
          className="text-sm tracking-[0.18em] text-ink-500 uppercase"
        >
          Galerie video
        </h2>
      ) : null}
      <ul className={cn("grid grid-cols-1 gap-3 sm:grid-cols-2", showTitle ? "mt-5" : undefined)}>
        {items.map((item, index) => (
          <li key={item.id} className="overflow-hidden rounded-xl bg-ink-900/5 shadow-card">
            <button
              type="button"
              onClick={() => setActiveIndex(index)}
              className="group relative block w-full overflow-hidden text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink-900 focus-visible:ring-offset-2 focus-visible:ring-offset-paper-100"
            >
              {/* eslint-disable-next-line @next/next/no-img-element -- thumbnail YouTube */}
              <img
                src={youtubeThumbnailUrl(item.id, "mqdefault")}
                alt={item.descriere || `${titlu} – video ${index + 1}`}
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
              {item.descriere ? (
                <span
                  aria-hidden
                  className="pointer-events-none absolute inset-x-0 bottom-0 z-10 bg-gradient-to-t from-ink-900/85 via-ink-900/45 to-transparent px-4 pb-4 pt-12 text-sm font-medium leading-relaxed text-white sm:px-5 sm:pb-5"
                >
                  {item.descriere}
                </span>
              ) : null}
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
              items={items}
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
