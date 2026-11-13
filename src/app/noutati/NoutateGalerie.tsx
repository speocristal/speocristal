"use client";

import { useEffect, useState } from "react";
import { PublicStorageImage } from "@/app/_components/PublicStorageImage";
import { Dialog } from "@/components/ui/dialog";
import { useHorizontalSwipe } from "@/hooks/useHorizontalSwipe";
import { isOptimizableMediaImageUrl } from "@/lib/storage-images";

type NoutateGalerieProps = {
  urls: string[];
  titlu: string;
  /** Ascunde titlul vizibil al galeriei. */
  showTitle?: boolean;
  className?: string;
  layout?: "mosaic" | "timeline";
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
  const swipeHandlers = useHorizontalSwipe({
    onSwipeLeft: onNext,
    onSwipeRight: onPrev,
  });

  return (
    <>
      <Dialog.Backdrop className="bg-[#101812]/90" />
      <Dialog.Popup className="inset-0 flex h-dvh w-full max-w-none translate-x-0 translate-y-0 flex-col rounded-none border-0 bg-[#dfe3d8] p-0 text-[#283025] sm:inset-auto sm:top-1/2 sm:left-1/2 sm:h-auto sm:w-[calc(100%-1.5rem)] sm:max-w-6xl sm:-translate-x-1/2 sm:-translate-y-1/2 sm:rounded-2xl sm:border sm:bg-paper-50 sm:p-5 sm:text-ink-900">
        <div className="mb-3 hidden shrink-0 items-center justify-between gap-3 px-1 sm:flex">
          <Dialog.Title className="text-base text-[#283025] sm:text-lg sm:text-ink-900">
            {index + 1} / {urls.length}
          </Dialog.Title>
          <Dialog.Close
            aria-label="Închide galeria"
            className="border-[#283025]/15 bg-white/45 text-[#283025] hover:bg-white/70 sm:border-ink-900/10 sm:bg-paper-100 sm:text-ink-900 sm:hover:bg-paper-200"
          >
            <span aria-hidden className="text-xl leading-none">
              ×
            </span>
          </Dialog.Close>
        </div>
        <Dialog.Description className="sr-only">{label}</Dialog.Description>
        <div
          {...swipeHandlers}
          className="relative mx-auto h-[min(72dvh,820px)] min-h-[min(56dvh,480px)] w-full shrink-0 touch-pan-y overflow-hidden bg-[#cfd5c9] sm:h-[min(75vh,900px)] sm:rounded-xl sm:bg-ink-900/5"
        >
          {isOptimizableMediaImageUrl(url) ? (
            <div className="absolute inset-0 sm:hidden" aria-hidden>
              <PublicStorageImage
                src={url}
                alt=""
                sizes="100vw"
                className="scale-110 object-cover opacity-70 blur-xl saturate-125"
              />
            </div>
          ) : (
            // eslint-disable-next-line @next/next/no-img-element -- fundal blurat pentru URL extern
            <img
              src={url}
              alt=""
              aria-hidden
              className="absolute inset-0 size-full scale-110 object-cover opacity-70 blur-xl saturate-125 sm:hidden"
            />
          )}
          {isOptimizableMediaImageUrl(url) ? (
            <div className="absolute inset-0 z-[1]">
              <PublicStorageImage
                src={url}
                alt={label}
                sizes="(max-width: 1024px) 92vw, 900px"
                className="object-contain"
              />
            </div>
          ) : (
            // eslint-disable-next-line @next/next/no-img-element -- URL extern
            <img
              src={url}
              alt={label}
              className="absolute inset-0 z-[1] size-full object-contain"
            />
          )}
          {urls.length > 1 ? (
            <>
              <button
                type="button"
                onClick={onPrev}
                onPointerDown={(event) => event.stopPropagation()}
                aria-label="Imaginea anterioară"
                className="absolute left-3 top-1/2 z-10 flex size-11 -translate-y-1/2 items-center justify-center rounded-full border border-white/35 bg-ink-900/55 text-2xl text-white shadow-card backdrop-blur-md sm:hidden"
              >
                <span aria-hidden>‹</span>
              </button>
              <button
                type="button"
                onClick={onNext}
                onPointerDown={(event) => event.stopPropagation()}
                aria-label="Imaginea următoare"
                className="absolute right-3 top-1/2 z-10 flex size-11 -translate-y-1/2 items-center justify-center rounded-full border border-white/35 bg-ink-900/55 text-2xl text-white shadow-card backdrop-blur-md sm:hidden"
              >
                <span aria-hidden>›</span>
              </button>
            </>
          ) : null}
          <div className="pointer-events-none absolute inset-x-0 top-0 z-20 flex items-center justify-between bg-gradient-to-b from-black/45 to-transparent p-4 sm:hidden">
            <span className="text-sm font-semibold text-white drop-shadow">
              {index + 1} / {urls.length}
            </span>
            <Dialog.Close
              aria-label="Închide galeria"
              className="pointer-events-auto border-white/30 bg-black/25 text-white backdrop-blur-md hover:bg-black/40"
            >
              <span aria-hidden className="text-xl leading-none">
                ×
              </span>
            </Dialog.Close>
          </div>
        </div>
        {urls.length > 1 ? (
          <div className="mt-3 hidden shrink-0 items-center justify-between sm:flex">
            <button
              type="button"
              onClick={onPrev}
              className="rounded-full border border-[#283025]/20 bg-white/25 px-4 py-2 text-sm text-[#283025] transition-colors hover:bg-white/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#283025] sm:border-ink-900/15 sm:bg-transparent sm:text-ink-900 sm:hover:bg-paper-100 sm:focus-visible:ring-ink-900"
            >
              Anterior
            </button>
            <button
              type="button"
              onClick={onNext}
              className="rounded-full border border-[#283025]/20 bg-white/25 px-4 py-2 text-sm text-[#283025] transition-colors hover:bg-white/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#283025] sm:border-ink-900/15 sm:bg-transparent sm:text-ink-900 sm:hover:bg-paper-100 sm:focus-visible:ring-ink-900"
            >
              Următor
            </button>
          </div>
        ) : null}
      </Dialog.Popup>
    </>
  );
}

function MosaicTile({
  url,
  alt,
  className,
  containImage = false,
  overlayLabel,
  onClick,
}: {
  url: string;
  alt: string;
  className?: string;
  containImage?: boolean;
  overlayLabel?: string;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`group relative min-h-0 cursor-pointer overflow-hidden bg-ink-900/5 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink-900 focus-visible:ring-offset-2 focus-visible:ring-offset-paper-100 ${className ?? ""}`}
    >
      {isOptimizableMediaImageUrl(url) ? (
        <PublicStorageImage
          src={url}
          alt={alt}
          loading="lazy"
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
          className={`cursor-pointer transition-transform duration-500 group-hover:scale-[1.03] ${containImage ? "bg-[#e7e9df] object-contain" : "object-cover"}`}
        />
      ) : (
        // eslint-disable-next-line @next/next/no-img-element -- URL extern
        <img
          src={url}
          alt={alt}
          loading="lazy"
          className={`size-full cursor-pointer transition-transform duration-500 group-hover:scale-[1.03] ${containImage ? "bg-[#e7e9df] object-contain" : "object-cover"}`}
        />
      )}
      {overlayLabel ? (
        <span
          aria-hidden
          className="pointer-events-none absolute inset-0 bg-ink-900/25 transition-colors group-hover:bg-ink-900/35"
        />
      ) : null}
      {overlayLabel ? (
        <span className="pointer-events-none absolute right-3 bottom-3 rounded-full border border-ink-900/10 bg-paper-100 px-3.5 py-1.5 text-sm font-medium text-ink-900 shadow-card">
          {overlayLabel}
        </span>
      ) : null}
    </button>
  );
}

function seeAllLabel(count: number) {
  return count === 1 ? "Vezi fotografia" : `Vezi ${count} fotografii`;
}

/** Mosaic tip Airbnb: previzualizare + lightbox la click. */
function GalleryMosaic({
  urls,
  titlu,
  onOpen,
}: {
  urls: string[];
  titlu: string;
  onOpen: (index: number) => void;
}) {
  const count = urls.length;
  const [mobileIndex, setMobileIndex] = useState(0);
  const alt = (index: number) => `${titlu} – imagine ${index + 1}`;
  const moreThanPreview = count > 4;
  const overlayOnLastPreview = moreThanPreview ? seeAllLabel(count) : undefined;

  if (count === 1) {
    return (
      <MosaicTile
        url={urls[0]}
        alt={alt(0)}
        className="aspect-[4/3] w-full rounded-xl sm:aspect-[16/10]"
        onClick={() => onOpen(0)}
      />
    );
  }

  if (count === 2) {
    return (
      <div className="grid grid-cols-2 gap-2 sm:h-[min(52vh,420px)]">
        {urls.map((url, index) => (
          <MosaicTile
            key={url}
            url={url}
            alt={alt(index)}
            className="aspect-[4/3] rounded-xl sm:aspect-auto sm:h-full"
            onClick={() => onOpen(index)}
          />
        ))}
      </div>
    );
  }

  return (
    <>
      {/* Mobile: 1–2 imagini vizibile sau hero + pill */}
      <div className="sm:hidden">
        {count === 3 ? (
          <div className="grid grid-cols-2 gap-2">
            <MosaicTile
              url={urls[0]}
              alt={alt(0)}
              className="col-span-2 aspect-[16/10] rounded-xl"
              onClick={() => onOpen(0)}
            />
            <MosaicTile
              url={urls[1]}
              alt={alt(1)}
              className="aspect-square rounded-xl"
              onClick={() => onOpen(1)}
            />
            <MosaicTile
              url={urls[2]}
              alt={alt(2)}
              className="aspect-square rounded-xl"
              onClick={() => onOpen(2)}
            />
          </div>
        ) : (
          <div className="relative">
            <MosaicTile
              url={urls[mobileIndex]}
              alt={alt(mobileIndex)}
              className="aspect-[4/3] w-full rounded-xl"
              overlayLabel={seeAllLabel(count)}
              onClick={() => onOpen(mobileIndex)}
            />
            <button
              type="button"
              onClick={() => setMobileIndex((current) => (current - 1 + count) % count)}
              aria-label="Fotografia anterioară"
              className="absolute left-3 top-1/2 z-10 flex size-10 -translate-y-1/2 items-center justify-center rounded-full border border-white/35 bg-ink-900/55 text-2xl text-white shadow-card backdrop-blur-md"
            >
              <span aria-hidden>‹</span>
            </button>
            <button
              type="button"
              onClick={() => setMobileIndex((current) => (current + 1) % count)}
              aria-label="Fotografia următoare"
              className="absolute right-3 top-1/2 z-10 flex size-10 -translate-y-1/2 items-center justify-center rounded-full border border-white/35 bg-ink-900/55 text-2xl text-white shadow-card backdrop-blur-md"
            >
              <span aria-hidden>›</span>
            </button>
          </div>
        )}
      </div>

      {/* Desktop: mosaic 3 / 4+ */}
      <div
        className={`hidden gap-2 sm:grid sm:h-[min(52vh,440px)] ${
          count === 3 ? "sm:grid-cols-4 sm:grid-rows-2" : "sm:grid-cols-4 sm:grid-rows-2"
        }`}
      >
        {count === 3 ? (
          <>
            <MosaicTile
              url={urls[0]}
              alt={alt(0)}
              className="rounded-l-xl sm:col-span-2 sm:row-span-2 sm:rounded-l-xl sm:rounded-r-none"
              onClick={() => onOpen(0)}
            />
            <MosaicTile
              url={urls[1]}
              alt={alt(1)}
              className="sm:col-span-2 sm:row-span-1 sm:rounded-tr-xl"
              onClick={() => onOpen(1)}
            />
            <MosaicTile
              url={urls[2]}
              alt={alt(2)}
              className="sm:col-span-2 sm:col-start-3 sm:row-span-1 sm:row-start-2 sm:rounded-br-xl"
              onClick={() => onOpen(2)}
            />
          </>
        ) : (
          <>
            <MosaicTile
              url={urls[0]}
              alt={alt(0)}
              className="sm:col-span-2 sm:row-span-2 sm:rounded-l-xl sm:rounded-r-none"
              onClick={() => onOpen(0)}
            />
            <MosaicTile
              url={urls[1]}
              alt={alt(1)}
              className="sm:col-span-1 sm:row-span-2"
              onClick={() => onOpen(1)}
            />
            <MosaicTile
              url={urls[2]}
              alt={alt(2)}
              className="sm:col-span-1 sm:row-span-1 sm:rounded-tr-xl"
              onClick={() => onOpen(2)}
            />
            <MosaicTile
              url={urls[3]}
              alt={alt(3)}
              className="sm:col-span-1 sm:row-span-1 sm:rounded-br-xl sm:rounded-tr-none"
              overlayLabel={overlayOnLastPreview}
              onClick={() => onOpen(moreThanPreview ? 0 : 3)}
            />
          </>
        )}
      </div>
    </>
  );
}

export function NoutateGalerie({
  urls,
  titlu,
  showTitle = true,
  className = "",
  layout = "mosaic",
}: NoutateGalerieProps) {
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
    <section
      id="galerie-foto"
      aria-labelledby={showTitle ? "galerie-foto-heading" : undefined}
      aria-label={showTitle ? undefined : "Galerie foto"}
      className={`scroll-mt-28 ${className || (showTitle ? "mt-14" : "mt-8")}`.trim()}
    >
      {showTitle ? (
        <h2
          id="galerie-foto-heading"
          className="text-sm tracking-[0.18em] text-ink-500 uppercase"
        >
          Galerie foto
        </h2>
      ) : null}
      {layout === "timeline" ? (
        <div className={showTitle ? "mt-5" : ""}>
          <p className="mb-4 text-xs font-bold uppercase tracking-[.18em] text-[#778262]">
            Galerie foto <span className="ml-2 text-[#9aa58b]">/ {urls.length} {urls.length === 1 ? "imagine" : "imagini"}</span>
          </p>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 sm:gap-3">
            {urls.map((url, index) => (
              <MosaicTile
                key={`${url}-${index}`}
                url={url}
                alt={`${titlu} – imagine ${index + 1}`}
                className="aspect-[4/3] w-full rounded-xl"
                containImage
                onClick={() => setActiveIndex(index)}
              />
            ))}
          </div>
        </div>
      ) : (
        <div className={`overflow-hidden rounded-xl ${showTitle ? "mt-5" : ""}`.trim()}>
          <GalleryMosaic urls={urls} titlu={titlu} onOpen={setActiveIndex} />
        </div>
      )}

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
