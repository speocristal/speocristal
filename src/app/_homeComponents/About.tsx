import { PlaceholderImage } from "@/components/ui/placeholder-image";
import { Container } from "./Container";
import { FEATURES, PRACTICES } from "./data";
import { CalmIcon, HealthIcon, SmoothIcon } from "./icons";
import { photos } from "./photos";
import { Reveal } from "./Reveal";
import type { FeatureItemProps } from "./types";

const FEATURE_ICONS: Record<FeatureItemProps["icon"], typeof SmoothIcon> = {
  smooth: SmoothIcon,
  calm: CalmIcon,
  health: HealthIcon,
};

export function About() {
  return (
    <section
      id="despre"
      className="scroll-mt-24 bg-paper-100 pb-24 sm:pb-36"
      aria-labelledby="despre-heading"
    >
      <Container>
        <Reveal>
          <h2
            id="despre-heading"
            className="mx-auto max-w-4xl text-center font-display text-4xl leading-tight text-ink-900 sm:text-6xl"
          >
            Un spațiu fără distrageri pentru învățare și explorare
          </h2>
        </Reveal>

        <div className="mt-16 grid gap-12 sm:grid-cols-3 sm:gap-8">
          {FEATURES.map((item, index) => {
            const Icon = FEATURE_ICONS[item.icon];

            return (
              <Reveal key={item.title} delayMs={index * 80}>
                <article className="text-center">
                  <div className="mx-auto mb-5 flex justify-center text-ink-800">
                    <Icon />
                  </div>
                  <h3 className="font-display text-2xl text-ink-900">{item.title}</h3>
                  <p className="mx-auto mt-3 max-w-xs text-sm leading-7 text-ink-600">
                    {item.description}
                  </p>
                </article>
              </Reveal>
            );
          })}
        </div>

        <Reveal className="mt-24 sm:mt-32">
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
              <h3 className="mt-4 font-display text-3xl leading-tight text-ink-900 sm:text-4xl">
                Arată și se simte ca hârtia. Rulează în ritmul tău.
              </h3>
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
                <p className="mt-2 text-sm leading-7 text-ink-600">
                  {practice.description}
                </p>
              </article>
            </Reveal>
          ))}
        </div>
      </Container>
    </section>
  );
}
