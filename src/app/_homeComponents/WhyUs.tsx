import { PlaceholderImage } from "@/components/ui/placeholder-image";
import { Container } from "./Container";
import { photos } from "./photos";
import { Reveal } from "./Reveal";

export function WhyUs() {
  return (
    <section className="bg-paper-100 py-24 sm:py-36" aria-labelledby="afara-heading">
      <Container>
        <Reveal>
          <div className="grid items-center gap-10 lg:grid-cols-2 lg:gap-16">
            <div>
              <h2
                id="afara-heading"
                className="font-display text-3xl leading-tight text-ink-900 sm:text-4xl"
              >
                La revedere, lumină albastră
              </h2>
              <p className="mt-6 text-base leading-8 text-ink-600">
                Majoritatea dispozitivelor emit o lumină care-ți mută ritmul,
                chiar și pe noapte. Terenul nu. Peștera, pădurea și focul de
                seară rămân pe spectrul lor — fără ecran care te ține treaz.
              </p>
            </div>
            <PlaceholderImage
              src={photos.cavePool}
              tone="navy"
              alt="Lac subteran, cu stalactite reflectate în apă"
              className="aspect-[4/5] rounded-[2rem]"
              sizes="(min-width: 1024px) 50vw, 100vw"
            />
          </div>
        </Reveal>
      </Container>
    </section>
  );
}
