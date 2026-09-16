import { PlaceholderImage } from "@/components/ui/placeholder-image";
import { Container } from "./Container";
import { PRACTICES } from "./data";
import { photos } from "./photos";
import { Reveal } from "./Reveal";

export function About() {
  return (
    <section
      id="despre"
      className="scroll-mt-24 bg-paper-100 py-24 sm:py-36"
      aria-labelledby="despre-heading"
    >
      <Container>
        <Reveal>
          <div className="grid items-center gap-10 lg:grid-cols-2 lg:gap-16">
            <PlaceholderImage
              src={photos.heroCaveMouth}
              tone="forest"
              alt="Priveliște spre o pădure, văzută din gura unei peșteri"
              className="aspect-[4/5] rounded-[2rem]"
              sizes="(min-width: 1024px) 50vw, 100vw"
            />
            <div>
              <p className="text-sm tracking-[0.18em] text-ink-500 uppercase">
                Un ritm de hârtie, pe teren
              </p>
              <h2
                id="despre-heading"
                className="mt-4 font-display text-3xl leading-tight text-ink-900 sm:text-4xl"
              >
                Arată și se simte ca hârtia. Rulează în ritmul tău.
              </h2>
              <p className="mt-6 text-base leading-8 text-ink-600">
                Clubul Speologic Cristal a pornit din Oradea din întâlnirea dintre
                meșteșugul echipamentului și nevoia de a intra mai adânc. De atunci
                cartăm, coborâm și revenim — nu ca să cucerim peștera, ci ca să o
                înțelegem, fără compromisul grabei.
              </p>
            </div>
          </div>
        </Reveal>

        <div className="mt-24 grid gap-10 sm:mt-32 sm:grid-cols-3">
          {PRACTICES.map((practice, index) => (
            <Reveal key={practice.title} delayMs={index * 80}>
              <article>
                <PlaceholderImage
                  src={practice.imageSrc}
                  tone="paper"
                  alt={practice.alt}
                  label={practice.imageLabel}
                  className="aspect-[4/5] rounded-[1.75rem]"
                  sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                />
                <h3 className="mt-6 font-display text-2xl text-ink-900">
                  {practice.title}
                </h3>
                {practice.paragraphs.map((paragraph) => (
                  <p
                    key={paragraph}
                    className="mt-2 text-sm leading-7 text-ink-600"
                  >
                    {paragraph}
                  </p>
                ))}
              </article>
            </Reveal>
          ))}
        </div>
      </Container>
    </section>
  );
}
