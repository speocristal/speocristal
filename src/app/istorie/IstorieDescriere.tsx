"use client";

import { useEffect, useId, useRef, useState } from "react";

type IstorieDescriereProps = {
  html: string;
};

export function IstorieDescriere({ html }: IstorieDescriereProps) {
  const contentId = useId();
  const contentRef = useRef<HTMLDivElement>(null);
  const [expanded, setExpanded] = useState(false);
  const [isClamped, setIsClamped] = useState(false);

  useEffect(() => {
    const content = contentRef.current;
    if (!content || expanded) {
      return;
    }

    const measure = () => {
      setIsClamped(content.scrollHeight > content.clientHeight + 1);
    };

    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(content);
    return () => observer.disconnect();
  }, [expanded, html]);

  return (
    <div className="max-w-[72ch]">
      <div className="relative">
        <div
          ref={contentRef}
          id={contentId}
          className={`articol-continut text-[1.02rem] leading-[1.85] text-[#3f4a3c] sm:text-[1.08rem] ${
            expanded ? "" : "istorie-descriere-restransa"
          }`}
          dangerouslySetInnerHTML={{ __html: html }}
        />
        {!expanded && isClamped ? (
          <div className="istorie-descriere-ceata" aria-hidden />
        ) : null}
      </div>

      {isClamped ? (
        <button
          type="button"
          className="mt-3 inline-flex border-b border-[#899574] pb-1 text-sm font-bold text-[#3e5338] transition-colors hover:border-[#3e5338]"
          aria-expanded={expanded}
          aria-controls={contentId}
          onClick={() => setExpanded((value) => !value)}
        >
          {expanded ? "Citește mai puțin" : "Citește mai mult"}
        </button>
      ) : null}
    </div>
  );
}
