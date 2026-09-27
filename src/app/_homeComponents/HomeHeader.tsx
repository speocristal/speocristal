"use client";

import Link from "next/link";

const links = [
  { href: "#despre", label: "Despre" },
  { href: "#explorare", label: "Explorare" },
  { href: "#galerie", label: "Galerie" },
  { href: "/noutati", label: "Noutăți" },
];

export function HomeHeader() {
  return (
    <header className="absolute inset-x-0 top-0 z-30 px-4 pt-5 sm:px-8 sm:pt-8">
      <a href="#continut" className="sr-only focus:not-sr-only focus:absolute focus:left-6 focus:top-6 focus:rounded-full focus:bg-white focus:px-5 focus:py-3 focus:text-[#22251c]">Sari la conținut</a>
      <div className="mx-auto flex max-w-7xl items-start justify-between gap-3">
        <nav aria-label="Navigare principală" className="flex min-h-12 items-center gap-1 rounded-full border border-white/25 bg-white/15 px-2 text-white shadow-lg backdrop-blur-xl sm:gap-3 sm:px-3">
          <Link href="/#acasa" aria-label="Cristal — acasă" className="flex h-9 items-center rounded-full px-3 text-sm font-extrabold tracking-[-0.08em] sm:px-4 sm:text-base">CR<span className="text-[#dddfac]">.</span></Link>
          <span aria-hidden className="hidden h-5 w-px bg-white/25 sm:block" />
          <div className="hidden items-center sm:flex">
            {links.map((link) => <Link key={link.href} href={link.href} className="rounded-full px-3 py-2 text-xs font-medium text-white/90 transition hover:bg-white/15 hover:text-white focus-visible:outline-2 focus-visible:outline-white">{link.label}</Link>)}
          </div>
          <details className="group relative sm:hidden">
            <summary className="flex h-9 cursor-pointer list-none items-center rounded-full px-3 text-xs font-semibold marker:hidden">Meniu <span aria-hidden className="ml-2">⌄</span></summary>
            <div className="absolute left-[-3.5rem] top-12 grid min-w-44 gap-1 rounded-2xl border border-white/30 bg-[#30382b]/95 p-2 shadow-xl backdrop-blur-xl">
              {links.map((link) => <Link key={link.href} href={link.href} onClick={(event) => event.currentTarget.closest("details")?.removeAttribute("open")} className="rounded-xl px-3 py-2 text-sm text-white hover:bg-white/15">{link.label}</Link>)}
              <Link href="/pesteri" onClick={(event) => event.currentTarget.closest("details")?.removeAttribute("open")} className="rounded-xl px-3 py-2 text-sm text-white hover:bg-white/15">Peșteri</Link>
            </div>
          </details>
        </nav>
        <Link href="/contact" className="inline-flex min-h-12 items-center justify-center whitespace-nowrap rounded-full bg-white px-4 text-xs font-bold text-[#22251c] shadow-lg transition hover:bg-[#e6e7d0] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white sm:px-6 sm:text-sm">Hai cu noi <span aria-hidden className="ml-2">↗</span></Link>
      </div>
    </header>
  );
}
