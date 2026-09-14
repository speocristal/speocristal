"use client";

import Link from "next/link";
import { PlaceholderImage } from "@/components/ui/placeholder-image";
import { Tabs } from "@/components/ui/tabs";
import { Container } from "./Container";
import { EXPEDITIONS } from "./data";
import { Reveal } from "./Reveal";
import type { ExpeditionCardProps } from "./types";

const FILTERS = [
  { value: "toate", label: "Toate" },
  { value: "usor", label: "Ușor" },
  { value: "mediu", label: "Mediu" },
  { value: "avansat", label: "Avansat" },
] as const;

function ExpeditionCard({ expedition }: { expedition: ExpeditionCardProps }) {
  return (
    <article>
      <PlaceholderImage
        src={expedition.imageSrc}
        tone={expedition.tone}
        alt={expedition.imageLabel}
        className="aspect-[4/5] w-full rounded-[1.5rem]"
        sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
      />
      <p className="mt-4 text-xs tracking-[0.16em] text-ink-500 uppercase">
        {expedition.location} · {expedition.duration}
      </p>
      <h3 className="mt-2 font-display text-2xl text-ink-900">{expedition.name}</h3>
      <p className="mt-2 text-sm leading-7 text-ink-600">{expedition.description}</p>
      <Link
        href="/#contact"
        className="mt-3 inline-flex text-sm font-medium text-ink-900 underline decoration-ink-900/20 underline-offset-4 transition-colors hover:decoration-ink-900"
      >
        Vezi traseul
      </Link>
    </article>
  );
}

function ExpeditionGrid({ items }: { items: ExpeditionCardProps[] }) {
  return (
    <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-3 lg:gap-x-8 lg:gap-y-14">
      {items.map((expedition, index) => (
        <Reveal key={expedition.id} delayMs={index * 70}>
          <ExpeditionCard expedition={expedition} />
        </Reveal>
      ))}
    </div>
  );
}

export function Expeditions() {
  return (
    <section
      id="expeditii"
      className="scroll-mt-24 bg-paper-100 py-24 sm:py-36"
      aria-labelledby="expeditii-heading"
    >
      <Container>
        <Reveal>
          <h2
            id="expeditii-heading"
            className="mx-auto max-w-3xl text-center font-display text-4xl text-ink-900 sm:text-6xl"
          >
            Cu toate traseele de care ai nevoie
          </h2>
          <p className="mx-auto mt-5 max-w-xl text-center text-base leading-8 text-ink-600">
            Folosești tot ce contează, fără distragerile care nu țin de teren.
          </p>
        </Reveal>

        <Tabs.Root defaultValue="toate" className="mt-12">
          <Tabs.List aria-label="Filtrează după dificultate" className="mx-auto">
            {FILTERS.map((filter) => (
              <Tabs.Tab key={filter.value} value={filter.value}>
                {filter.label}
              </Tabs.Tab>
            ))}
          </Tabs.List>
          {FILTERS.map((filter) => (
            <Tabs.Panel key={filter.value} value={filter.value}>
              <ExpeditionGrid
                items={
                  filter.value === "toate"
                    ? EXPEDITIONS
                    : EXPEDITIONS.filter((item) => item.difficulty === filter.value)
                }
              />
            </Tabs.Panel>
          ))}
        </Tabs.Root>
      </Container>
    </section>
  );
}
