import Link from "next/link";
import { DeferredPlaceholderImage } from "@/components/ui/deferred-placeholder-image";
import { DesktopOnlyPhoto } from "./DesktopOnlyPhoto";
import { photos } from "./photos";

const archivePortraits = [
  {
    src: photos.gaborHalasi,
    alt: "Gábor Halasi, speolog al clubului Cristal",
    name: "Gábor Halasi",
  },
  {
    src: photos.dorelBorodan,
    alt: "Dorel Borodan, speolog al clubului Cristal",
    name: "Dorel Borodan",
  },
] as const;

const manifestoPhotoImageClass = "grayscale contrast-[1.03]";

function ManifestoPhotoScrim() {
  return (
    <div
      aria-hidden
      className="pointer-events-none absolute inset-0 z-[1] bg-[#2c3028]/25"
    />
  );
}

export function Manifesto() {
  return (
    <section
      id="despre"
      className="scroll-mt-10 overflow-x-clip bg-[#f5f3ed] px-5 py-20 text-[#282d23] sm:px-8 sm:py-32 lg:px-12"
      aria-labelledby="manifest-heading"
    >
      <div className="mx-auto max-w-7xl">
        <div className="grid gap-7 lg:grid-cols-[1.15fr_.85fr] lg:items-end lg:gap-16">
          <div data-home-reveal>
            <p className="mb-5 text-xs font-bold uppercase tracking-[.23em] text-[#777f57]">
              01 / Povestea noastră
            </p>
            <h2
              id="manifest-heading"
              className="max-w-[14ch] text-5xl font-semibold leading-[.98] tracking-[-.065em] sm:text-7xl lg:text-[5.6rem]"
            >
              De peste patru decenii, explorăm împreună
              <span className="text-[#a3aa76]">.</span>
            </h2>
          </div>
          <div data-home-reveal className="max-w-lg pb-2">
            <p className="text-lg leading-8 text-[#5a6154]">
              Povestea Cristal a început cu întâlnirea dintre Gábor Halasi și Dorel Borodan la Vadu
              Crișului, în 1980, și a prins contur la Oradea, pe 19 noiembrie 1981, odată cu
              înființarea clubului. De atunci, generații de speologi au explorat și cartat peșteri,
              au documentat descoperiri și au transmis mai departe experiența lor.
            </p>
            <Link
              href="/istorie"
              className="mt-7 inline-flex items-center gap-3 border-b border-[#68734e] pb-2 text-sm font-bold text-[#394329] transition hover:gap-5"
            >
              Descoperă istoria clubului <span aria-hidden>↗</span>
            </Link>
          </div>
        </div>

        <div className="mt-10 grid gap-4 sm:mt-14 sm:grid-cols-12 sm:gap-5 lg:mt-20">
          <div
            data-home-reveal="photo"
            className="relative min-h-[290px] overflow-hidden rounded-[1.75rem] sm:col-span-5 sm:min-h-[470px]"
          >
            <DeferredPlaceholderImage
              src={photos.initiere}
              tone="forest"
              alt="Participanți la o ieșire de inițiere în speologie"
              className="absolute inset-0 size-full"
              imageClassName={manifestoPhotoImageClass}
              sizes="(min-width: 640px) 40vw, 100vw"
            />
            <ManifestoPhotoScrim />
          </div>

          <div className="grid gap-4 sm:col-span-7 sm:gap-5">
            <div className="hidden grid-cols-2 gap-4 sm:grid sm:min-h-[290px]">
              {archivePortraits.map((portrait) => (
                <div
                  key={portrait.name}
                  data-home-reveal="photo"
                  className="relative min-h-[240px] overflow-hidden rounded-[1.75rem] bg-[#1a1a1a] sm:min-h-[290px]"
                >
                  {/* Deferred: pe mobil grila e display:none, iar <img loading=lazy> s-ar descărca oricum. */}
                  <DeferredPlaceholderImage
                    src={portrait.src}
                    alt={portrait.alt}
                    tone="forest"
                    className="absolute inset-0 size-full"
                    imageClassName={`object-[0_-20px] ${manifestoPhotoImageClass}`}
                    sizes="29vw"
                  />
                  <ManifestoPhotoScrim />
                  <div className="absolute inset-x-0 bottom-0 z-[2] bg-gradient-to-t from-black/80 via-black/35 to-transparent px-4 pb-4 pt-10">
                    <span className="text-[11px] font-semibold uppercase tracking-[.14em] text-white/90">
                      {portrait.name}
                    </span>
                  </div>
                </div>
              ))}
            </div>

            <div className="grid gap-4 sm:grid-cols-2 sm:gap-5">
              <DesktopOnlyPhoto
                src={photos.stagiu}
                alt="Membri ai clubului la un stagiu de speologie"
                sizes="30vw"
                imageClassName={manifestoPhotoImageClass}
                scrim
                className="relative hidden min-h-[240px] overflow-hidden rounded-[1.75rem] bg-[#293126] sm:block"
              />
              <div
                data-home-reveal
                className="flex min-h-[185px] flex-col justify-between rounded-[1.75rem] bg-[#dce1c0] p-6 sm:min-h-[240px] sm:p-7"
              >
                <span className="text-xs font-bold uppercase tracking-[.2em] text-[#68734e]">
                  Din 1981 · Oradea
                </span>
                <p className="text-2xl font-semibold leading-tight tracking-[-.04em] sm:text-3xl">
                  O istorie scrisă în peșteri de generații de speologi.
                </p>
                <span aria-hidden className="text-3xl">
                  ↗
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
