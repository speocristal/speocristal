import { Button } from "@/components/ui/button";
import { PlaceholderImage } from "@/components/ui/placeholder-image";
import { Container } from "./Container";
import { photos } from "./photos";
import { Reveal } from "./Reveal";

export function CTA() {
  return (
    <section
      id="contact"
      className="scroll-mt-24 bg-paper-100 py-24 sm:py-36"
      aria-labelledby="contact-heading"
    >
      <Container>
        <Reveal>
          <PlaceholderImage
            src={photos.heroCaveMouth}
            tone="forest"
            alt="Priveliște spre o pădure, văzută din gura unei peșteri"
            className="aspect-[16/10] rounded-[2rem] sm:rounded-[2.5rem]"
            sizes="(min-width: 1024px) 72rem, 100vw"
          />
        </Reveal>
        <Reveal>
          <div className="mx-auto mt-14 max-w-2xl text-center">
            <h2
              id="contact-heading"
              className="font-display text-4xl leading-tight text-ink-900 sm:text-6xl"
            >
              Intră lent. Ieși întreg.
            </h2>
            <p className="mt-5 text-base leading-8 text-ink-600">
              Următoarea ieșire se anunță pe e-mail. Locuri puține, ritm clar.
            </p>
            <div className="mt-8">
              <Button size="lg" href="mailto:contact@speocristal.ro">
                Alătură-te
              </Button>
            </div>
          </div>
        </Reveal>
      </Container>
    </section>
  );
}
