import { PlaceholderImage } from "@/components/ui/placeholder-image";
import { Container } from "./Container";
import { OUTDOOR_BENEFITS } from "./data";
import { EyeIcon, SleepIcon, SunIcon } from "./icons";
import { photos } from "./photos";
import { Reveal } from "./Reveal";
import type { OutdoorBenefitProps } from "./types";

const ICONS: Record<OutdoorBenefitProps["icon"], typeof EyeIcon> = {
  eye: EyeIcon,
  sun: SunIcon,
  sleep: SleepIcon,
};

export function WhyUs() {
  return (
    <section
      id="echipa"
      className="scroll-mt-24 bg-paper-100 py-24 sm:py-36"
      aria-labelledby="afara-heading"
    >
      <Container>
        <Reveal>
          <PlaceholderImage
            src={photos.personBench}
            tone="forest"
            alt="Peisaj deschis, cu cer și teren în lumină de zi"
            className="aspect-[16/9] rounded-[2rem] sm:rounded-[2.5rem]"
            sizes="(min-width: 1024px) 72rem, 100vw"
          />
        </Reveal>

        <Reveal>
          <h2
            id="afara-heading"
            className="mx-auto mt-16 max-w-3xl text-center font-display text-4xl leading-tight text-ink-900 sm:mt-20 sm:text-6xl"
          >
            e un club pe care îl poți trăi afară
          </h2>
          <p className="mx-auto mt-6 max-w-xl text-center text-base leading-8 text-ink-600">
            Citești harta în plină zi, cu soarele ca lanternă. Cristal se
            aprinde frumos în pădure, fără reflexii care te scot din ritm — poți
            ieși oricând.
          </p>
        </Reveal>

        <div className="mt-16 grid gap-12 sm:grid-cols-3">
          {OUTDOOR_BENEFITS.map((item, index) => {
            const Icon = ICONS[item.icon];

            return (
              <Reveal key={item.title} delayMs={index * 80}>
                <article className="text-center">
                  <div className="mx-auto mb-4 flex justify-center text-ink-800">
                    <Icon />
                  </div>
                  <h3 className="font-display text-xl text-ink-900">{item.title}</h3>
                  <p className="mx-auto mt-2 max-w-xs text-sm leading-7 text-ink-600">
                    {item.description}
                  </p>
                </article>
              </Reveal>
            );
          })}
        </div>

        <Reveal className="mt-20 sm:mt-28">
          <div className="grid items-center gap-10 lg:grid-cols-2 lg:gap-16">
            <div>
              <h3 className="font-display text-3xl leading-tight text-ink-900 sm:text-4xl">
                La revedere, lumină albastră
              </h3>
              <p className="mt-6 text-base leading-8 text-ink-600">
                Majoritatea dispozitivelor emit o lumină care-ți mută ritmul,
                chiar și pe noapte. Terenul nu. Peștera, pădurea și focul de
                seară rămân pe spectrul lor — fără ecran care te ține treaz.
              </p>
            </div>
            <PlaceholderImage
              src={photos.sunForest}
              tone="forest"
              alt="Pădure scăldată în lumină naturală"
              className="aspect-[4/5] rounded-[2rem]"
              sizes="(min-width: 1024px) 50vw, 100vw"
            />
          </div>
        </Reveal>
      </Container>
    </section>
  );
}
