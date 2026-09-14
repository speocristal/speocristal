"use client";

import { useEffect, useState } from "react";
import { useInView } from "@/hooks/useInView";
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
    <article ref={ref} className="min-w-0 text-left">
      <p className="font-display text-3xl tabular-nums leading-none text-white sm:text-4xl lg:text-5xl">
        {value}
        {stat.suffix}
      </p>
      <p className="mt-1.5 max-w-[9em] text-xs leading-snug text-white/70 sm:text-sm">
        {stat.label}
      </p>
    </article>
  );
}

export function Stats() {
  return (
    <div
      className="mt-auto flex items-end gap-8 sm:gap-12 lg:gap-16"
      aria-label="Cristal dintr-o privire"
    >
      {STATS.map((stat) => (
        <AnimatedStat key={stat.label} stat={stat} />
      ))}
    </div>
  );
}
