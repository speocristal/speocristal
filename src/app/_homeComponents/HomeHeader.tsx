"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Logo } from "./Logo";

const links = [
  { href: "/", label: "Acasă" },
  { href: "/pesteri", label: "Peșteri" },
  { href: "/istorie", label: "Istorie" },
  { href: "/noutati", label: "Noutăți" },
  { href: "/contact", label: "Contact" },
];

export function HomeHeader() {
  const pathname = usePathname();
  const isCurrent = (href: string) => href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`);

  return (
    <header className="sticky top-0 z-50 h-0 px-4 sm:px-8">
      <a href="#continut" className="sr-only focus:not-sr-only focus:absolute focus:left-6 focus:top-4 focus:rounded-full focus:bg-white focus:px-5 focus:py-3 focus:text-[#22251c]">Sari la conținut</a>
      <div data-hero-reveal className="mx-auto flex max-w-7xl items-start justify-between gap-3 pt-4 sm:pt-6">
        <nav aria-label="Navigare principală" className="flex min-h-14 items-center gap-1 rounded-full border border-white/20 bg-[#252b22]/75 px-2 text-white shadow-[0_12px_38px_rgba(0,0,0,.18)] backdrop-blur-xl sm:gap-2 sm:px-3">
          <Link href="/" aria-label="Club Speologic Cristal — acasă" className="flex size-10 shrink-0 items-center justify-center rounded-full transition hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-white sm:size-11">
            <Logo className="size-9 sm:size-10" priority />
          </Link>
          <span aria-hidden className="hidden h-5 w-px bg-white/25 sm:block" />
          <div className="hidden items-center md:flex">
            {links.map((link) => <Link key={link.href} href={link.href} aria-current={isCurrent(link.href) ? "page" : undefined} className="rounded-full px-3 py-2 text-xs font-medium text-white/90 transition hover:bg-white/15 hover:text-white focus-visible:outline-2 focus-visible:outline-white lg:text-sm">{link.label}</Link>)}
          </div>
          <details className="group relative md:hidden">
            <summary className="flex h-10 cursor-pointer list-none items-center rounded-full px-3 text-xs font-semibold marker:hidden">Meniu <span aria-hidden className="ml-2 transition group-open:rotate-180">⌄</span></summary>
            <div className="absolute left-[-3.25rem] top-12 grid min-w-44 gap-1 rounded-2xl border border-white/20 bg-[#252b22]/95 p-2 shadow-xl backdrop-blur-xl">
              {links.map((link) => <Link key={link.href} href={link.href} aria-current={isCurrent(link.href) ? "page" : undefined} onClick={(event) => event.currentTarget.closest("details")?.removeAttribute("open")} className="rounded-xl px-3 py-2 text-sm text-white hover:bg-white/15">{link.label}</Link>)}
            </div>
          </details>
        </nav>
        <Link href="/contact" className="inline-flex min-h-14 items-center justify-center whitespace-nowrap rounded-full bg-white px-4 text-xs font-bold text-[#22251c] shadow-[0_12px_38px_rgba(0,0,0,.18)] transition hover:bg-[#e6e7d0] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white sm:px-6 sm:text-sm">Hai cu noi <span aria-hidden className="ml-2">↗</span></Link>
      </div>
    </header>
  );
}
