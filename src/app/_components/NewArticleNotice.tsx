"use client";

import { useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { ArrowUpRight, Newspaper, X } from "lucide-react";
import { noutatePublicPath } from "@/lib/noutati";

const STORAGE_KEY = "speocristal-last-seen-news";

function subscribe(onChange: () => void) {
  window.addEventListener("storage", onChange);
  window.addEventListener("speocristal-news-seen", onChange);
  return () => {
    window.removeEventListener("storage", onChange);
    window.removeEventListener("speocristal-news-seen", onChange);
  };
}

export function NewArticleNotice({ article }: { article: { id: number; slug: string; titlu: string } }) {
  const [dismissed, setDismissed] = useState(false);
  const unread = useSyncExternalStore(
    subscribe,
    () => {
      try {
        return localStorage.getItem(STORAGE_KEY) !== String(article.id);
      } catch {
        return true;
      }
    },
    () => false,
  );

  if (!unread || dismissed) return null;

  function markSeen() {
    try {
      localStorage.setItem(STORAGE_KEY, String(article.id));
      window.dispatchEvent(new Event("speocristal-news-seen"));
    } catch {
      setDismissed(true);
    }
  }

  return (
    <aside
      data-news-notice
      role="status"
      aria-label="Noutate publicată recent"
      // `before:hidden` scoate SVG-ul noise: altfel cardul e numărat ca „imagine” LCP (apare târziu → LCP ~9s pe mobil).
      className="site-header-glass fixed bottom-3 right-3 z-40 w-[min(20rem,calc(100vw-1.5rem))] rounded-[1.15rem] p-3 text-white before:hidden motion-safe:animate-in motion-safe:fade-in motion-safe:slide-in-from-bottom-3 sm:bottom-5 sm:right-5 sm:w-[20rem] sm:p-3.5"
    >
      <div className="flex items-stretch gap-3">
        <span className="flex w-11 shrink-0 items-center justify-center rounded-[0.8rem] border border-white/20 bg-white/15 text-white">
          <Newspaper className="size-4" aria-hidden="true" />
        </span>
        <div className="min-w-0 flex-1 pr-6">
          <p className="line-clamp-2 text-sm font-semibold leading-snug">{article.titlu}</p>
          <Link
            href={noutatePublicPath(article.slug)}
            onClick={markSeen}
            className="mt-1.5 inline-flex min-h-7 items-center gap-1.5 border-b border-white/45 text-xs font-bold text-white transition hover:border-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
          >
            Citește noutatea <ArrowUpRight className="size-3.5" aria-hidden="true" />
          </Link>
        </div>
        <button
          type="button"
          onClick={markSeen}
          aria-label="Închide notificarea"
          className="absolute -right-1 -top-1 flex size-8 items-center justify-center rounded-full text-white/70 transition hover:bg-white/10 hover:text-white focus-visible:outline-2 focus-visible:outline-white"
        >
          <X className="size-3.5" aria-hidden="true" />
        </button>
      </div>
    </aside>
  );
}
