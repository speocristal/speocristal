import { Accordion } from "@/components/ui/accordion";
import { Container } from "./Container";
import { FAQ_ITEMS } from "./data";
import { Reveal } from "./Reveal";

export function Letter() {
  return (
    <section className="bg-paper-100 py-24 sm:py-36" aria-labelledby="scrisoare-heading">
      <Container className="max-w-3xl">
        <Reveal>
          <h2
            id="scrisoare-heading"
            className="text-center font-display text-4xl text-ink-900 sm:text-5xl"
          >
            Cristal e un club cu grijă publică
          </h2>
          <div className="mt-12 space-y-6 text-base leading-8 text-ink-700 sm:text-lg sm:leading-9">
            <p>
              Una dintre surprizele lumii de afară a fost să văd cât de bine
              intenționați sunt oamenii care construiesc lucruri care totuși ne
              obosesc. Nu pentru că ar fi răi — ci pentru că ritmul pe care îl
              slujesc cere atenție ca monedă.
            </p>
            <p>
              Ca să facem speologie care face mai puțin rău, nu e destul să
              credem că suntem oameni buni. Trebuie să scoatem grabă, bravură și
              conținut din mijlocul traseului.
            </p>
            <p>
              De aceea Cristal rămâne un club: nu doar o datorie față de membri,
              ci și una față de golul pe care îl străbatem.
            </p>
            <p className="font-display text-2xl leading-snug text-ink-900 sm:text-3xl">
              Să ajutăm tehnologia și umanitatea — și muntele — să trăiască
              bine împreună.
            </p>
          </div>
          <p className="mt-10 text-sm text-ink-500">
            Club Speologic Cristal
            <br />
            Oradea · din 1980
          </p>
        </Reveal>
      </Container>
    </section>
  );
}

export function Faq() {
  return (
    <section
      id="intrebari"
      className="scroll-mt-10 bg-[#e8ead8] px-2 py-24 sm:py-32"
      aria-labelledby="intrebari-heading"
    >
      <Container className="max-w-3xl">
        <Reveal>
          <div data-home-reveal>
          <p className="mb-4 text-center text-xs font-bold uppercase tracking-[.2em] text-[#78805b]">Înainte de prima ieșire</p>
          <h2
            id="intrebari-heading"
            className="text-center text-4xl font-semibold tracking-[-.06em] text-[#282d23] sm:text-6xl"
          >
            Întrebări frecvente
          </h2>
          <div className="mt-12">
            <Accordion items={FAQ_ITEMS} />
          </div>
          </div>
        </Reveal>
      </Container>
    </section>
  );
}
