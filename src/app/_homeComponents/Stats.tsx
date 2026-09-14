"use client";

import { useEffect, useState } from "react";
import { useInView } from "@/hooks/useInView";
import { Container } from "./Container";
import { STATS } from "./data";
import type { StatItemProps } from "./types";

function AnimatedStat({ stat }: { stat: StatItemProps }) {
  const { ref, isInView } = useInView<HTMLDivElement>({ threshold: 0.4 });
  const [value, setValue] = useState(0);

  useEffect(() => {
    if (!isInView) {
      return;
    }

    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    const duration = prefersReduced ? 0 : 1200;
    const start = performance.now();

    let frame = 0;
    const tick = (now: number) => {
      const progress =
        duration === 0 ? 1 : Math.min((now - start) / duration, 1);
      const eased = 1 - (1 - progress) ** 3;
      setValue(Math.round(stat.value * eased));

      if (progress < 1) {
        frame = requestAnimationFrame(tick);
      }
    };

    frame = requestAnimationFrame(tick);

    return () => cancelAnimationFrame(frame);
  }, [isInView, stat.value]);

  return (
    <article ref={ref} className="text-center">
      <p className="font-display text-5xl tabular-nums text-ink-900 sm:text-6xl">
        {value}
        {stat.suffix}
      </p>
      <p className="mt-3 text-xs tracking-[0.18em] text-ink-500 uppercase">
        {stat.label}
      </p>
    </article>
  );
}

export function Stats() {
  return (
    <section className="bg-paper-100 py-24 sm:py-32" aria-labelledby="stats-heading">
      <Container>
        <h2
          id="stats-heading"
          className="mb-16 text-center font-display text-3xl text-ink-900 sm:text-4xl"
        >
          Cristal dintr-o privire
        </h2>
        <div className="grid grid-cols-2 gap-10 lg:grid-cols-4 lg:gap-8">
          {STATS.map((stat) => (
            <AnimatedStat key={stat.label} stat={stat} />
          ))}
        </div>
      </Container>
    </section>
  );
}
