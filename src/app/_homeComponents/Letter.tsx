import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import {
  AccordionHeader,
  AccordionItem,
  AccordionPanel,
  AccordionRoot,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Container } from "./Container";
import type { HomeFaqItem } from "@/lib/home-data";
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
            Clubul de Speologie Cristal Oradea
            <br />
            Oradea · din 1980
          </p>
        </Reveal>
      </Container>
    </section>
  );
}

export function Faq({ items }: { items: HomeFaqItem[] }) {
  return (
    <section
      id="intrebari"
      className="scroll-mt-24 overflow-x-clip bg-[#f5f3ed] px-5 py-24 text-[#283025] sm:px-8 sm:py-32 lg:px-10"
      aria-labelledby="intrebari-heading"
    >
      <div className="mx-auto grid max-w-7xl gap-14 lg:grid-cols-[.8fr_1.2fr] lg:gap-20">
        <div data-home-reveal className="lg:sticky lg:top-36 lg:self-start">
          <p className="text-xs font-bold uppercase tracking-[.2em] text-[#78805b]">05 / Înainte de prima ieșire</p>
          <h2 id="intrebari-heading" className="mt-5 max-w-[12ch] text-5xl font-semibold leading-[.98] tracking-[-.075em] sm:text-6xl lg:text-7xl">Ai întrebări?<span className="text-[#8d9a70]"> Avem răspunsuri.</span></h2>
          <p className="mt-7 max-w-md text-base leading-8 text-[#667160] sm:text-lg">
            Vrei să vii cu noi? Află cum poți începe, ce echipament îți trebuie și la ce să te
            aștepți.
          </p>
          <div className="mt-10 border-t border-[#cbd2bd] pt-6">
            <p className="text-sm font-semibold text-[#4e5b47]">Nu ai găsit ce căutai?</p>
            <Link href="/contact#mesaj" className="mt-4 inline-flex min-h-12 items-center gap-5 rounded-full bg-[#293328] px-6 text-sm font-bold text-white transition hover:bg-[#4d6047] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#293328]">Scrie-ne <ArrowUpRight aria-hidden className="size-4" /></Link>
          </div>
        </div>

        <div data-home-reveal className="min-w-0 border-t border-[#cbd2bd]">
          <AccordionRoot className="gap-0">
            {items.map((item, index) => (
              <AccordionItem key={`${item.title}-${index}`} value={`faq-${index}`} className="rounded-none border-0 border-b border-[#cbd2bd] bg-transparent shadow-none">
                <AccordionHeader>
                  <AccordionTrigger className="gap-5 bg-transparent px-0 py-7 text-left text-xl font-semibold leading-snug tracking-[-.035em] text-[#283025] hover:bg-transparent focus-visible:ring-[#293328] sm:py-9 sm:text-2xl [&_svg]:size-5 [&_svg]:text-[#6a795b]">
                    <span className="flex min-w-0 items-start gap-4 sm:gap-6"><span className="shrink-0 pt-1 text-xs font-bold tracking-[.12em] text-[#84916d] sm:pt-1.5">{String(index + 1).padStart(2, "0")}</span><span className="min-w-0 break-words">{item.title}</span></span>
                  </AccordionTrigger>
                </AccordionHeader>
                <AccordionPanel className="[&>div]:px-0 [&>div]:pb-8">
                  <p className="max-w-2xl pl-9 text-base leading-8 text-[#5d695c] sm:pl-12 sm:text-lg">{item.content}</p>
                </AccordionPanel>
              </AccordionItem>
            ))}
          </AccordionRoot>
        </div>
      </div>
    </section>
  );
}
