"use client";

import { useId, useState } from "react";

type FaqAccordionItem = {
  title: string;
  content: string;
};

/**
 * Acordeon FAQ fără dependențe (înlocuiește Base UI doar pe prima pagină, ca să nu
 * hidrateze/descarce ~28 KB JS pentru o secțiune de sub fold). Un singur răspuns
 * deschis o dată; răspunsurile sunt în HTML (și pentru crawlere), animația de
 * înălțime folosește grid-template-rows 0fr → 1fr (fără măsurători în JS).
 */
export function FaqAccordion({ items }: { items: FaqAccordionItem[] }) {
  const baseId = useId();
  const [open, setOpen] = useState<number | null>(null);

  return (
    <div className="flex w-full flex-col gap-0">
      {items.map((item, index) => {
        const isOpen = open === index;
        const triggerId = `${baseId}-t-${index}`;
        const panelId = `${baseId}-p-${index}`;

        return (
          <div
            key={`${item.title}-${index}`}
            className="overflow-hidden border-0 border-b border-[#cbd2bd]"
          >
            <h3 className="flex">
              <button
                id={triggerId}
                type="button"
                aria-expanded={isOpen}
                aria-controls={panelId}
                onClick={() => setOpen(isOpen ? null : index)}
                className="flex w-full items-center justify-between gap-5 bg-transparent px-0 py-7 text-left text-xl font-semibold leading-snug tracking-[-.035em] text-[#283025] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#293328] focus-visible:ring-inset sm:py-9 sm:text-2xl"
              >
                <span className="flex min-w-0 items-start gap-4 sm:gap-6">
                  <span className="shrink-0 pt-1 text-xs font-bold tracking-[.12em] text-[#84916d] sm:pt-1.5">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <span className="min-w-0 break-words">{item.title}</span>
                </span>
                <svg
                  aria-hidden
                  viewBox="0 0 16 16"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className={`size-5 shrink-0 text-[#6a795b] transition-transform duration-200 ${isOpen ? "rotate-180" : ""}`}
                >
                  <path d="M4 6l4 4 4-4" />
                </svg>
              </button>
            </h3>
            <div
              id={panelId}
              aria-labelledby={triggerId}
              inert={!isOpen}
              className={`grid transition-[grid-template-rows] duration-200 ease-out ${isOpen ? "grid-rows-[1fr]" : "grid-rows-[0fr]"}`}
            >
              <div className="min-h-0 overflow-hidden">
                <p className="max-w-2xl pb-8 pl-9 text-base leading-8 text-[#5d695c] sm:pl-12 sm:text-lg">
                  {item.content}
                </p>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
