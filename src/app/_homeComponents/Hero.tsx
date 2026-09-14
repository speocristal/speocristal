import { PlaceholderImage } from "@/components/ui/placeholder-image";
import { photos } from "./photos";

export function Hero() {
  return (
    <section id="acasa" className="bg-paper-100 px-5 pb-6 pt-24 sm:px-6 sm:pt-28 lg:px-8">
      <PlaceholderImage
        src={photos.mountainRidge}
        tone="forest"
        priority
        alt="Persoană pe o creastă de munte, privind spre văi împădurite"
        className="h-[70vh] w-full rounded-[1.5rem] sm:h-[78vh] lg:h-[calc(100svh-7.5rem)] lg:rounded-[2rem]"
        sizes="100vw"
      />
    </section>
  );
}
