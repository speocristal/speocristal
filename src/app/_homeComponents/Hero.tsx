import { PlaceholderImage } from "@/components/ui/placeholder-image";
import { photos } from "./photos";
import { Stats } from "./Stats";

export function Hero() {
  return (
    <section
      id="acasa"
      className="relative isolate h-svh overflow-hidden bg-navy-950"
      aria-labelledby="acasa-heading"
    >
      <PlaceholderImage
        src={photos.hero}
        tone="navy"
        priority
        alt="Lumină care cade spre interiorul unei peșteri"
        className="absolute inset-0 size-full"
        sizes="100vw"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-gradient-to-t from-navy-950/75 via-navy-950/20 to-navy-950/40"
      />
      <div className="relative flex h-full flex-col px-5 pb-8 pt-28 sm:px-10 sm:pb-10 lg:px-16 lg:pb-14 lg:pt-32">
        <div className="mt-[10vh] max-w-3xl lg:mt-[12vh]">
          <p className="text-sm text-white/75">Club Speologic Cristal</p>
          <h1
            id="acasa-heading"
            className="mt-3 font-display text-5xl font-light leading-[0.92] tracking-[-0.05em] text-white sm:text-6xl lg:text-7xl xl:text-[5.25rem]"
          >
            Peștera, <span className="whitespace-nowrap">redescoperită</span>
          </h1>
        </div>
        <Stats />
      </div>
    </section>
  );
}
