"use client";

import { Container } from "./Container";
import { TESTIMONIALS } from "./data";
import { Reveal } from "./Reveal";

function initials(name: string) {
  return name
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2);
}

export function Testimonials() {
  return (
    <section
      className="bg-paper-100 py-24 sm:py-32"
      aria-labelledby="testimoniale-heading"
    >
      <Container>
        <Reveal>
          <h2
            id="testimoniale-heading"
            className="text-center font-display text-4xl font-light tracking-[-0.04em] text-ink-900 sm:text-5xl"
          >
            Ce spun oamenii
          </h2>
        </Reveal>

        <div className="mt-14 grid gap-5 md:grid-cols-2">
          {TESTIMONIALS.map((item, index) => (
            <Reveal key={item.id} delayMs={index * 80}>
              <figure className="h-full rounded-[1.5rem] bg-paper-50 p-7 shadow-card sm:p-8">
                <figcaption className="flex items-center gap-3">
                  <span
                    aria-hidden
                    className="inline-flex size-10 items-center justify-center rounded-full bg-paper-200 font-display text-sm text-ink-800"
                  >
                    {initials(item.name)}
                  </span>
                  <div>
                    <p className="text-sm font-medium text-ink-900">{item.name}</p>
                    <p className="text-xs text-ink-500">{item.role}</p>
                  </div>
                </figcaption>
                <blockquote className="mt-5 text-base leading-8 text-ink-800">
                  „{item.quote}”
                </blockquote>
                <p className="mt-6 text-xs text-ink-500">{item.date}</p>
              </figure>
            </Reveal>
          ))}
        </div>
      </Container>
    </section>
  );
}
