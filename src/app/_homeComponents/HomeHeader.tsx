"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X } from "lucide-react";
import { FacebookIcon, InstagramIcon, WhatsAppIcon } from "./icons";
import { Logo } from "./Logo";
import { useClubSocial } from "@/app/_components/ClubSocialProvider";
import { Dialog } from "@/components/ui/dialog";
import { CLUB_NAME } from "@/lib/club";
import { cn } from "@/lib/utils";
import { CaveBackdrop } from "@/components/ui/cave-backdrop";

const mainLinks = [
  { href: "/", label: "Acasă" },
  { href: "/istorie", label: "Despre noi" },
  { href: "/pesteri", label: "Peșteri" },
  { href: "/noutati", label: "Noutăți" },
  { href: "/evenimente", label: "Evenimente" },
] as const;

export function HomeHeader() {
  const [menuOpen, setMenuOpen] = useState(false);
  const { facebookHref, instagramHref, whatsappHref } = useClubSocial();
  const socialActions = [
    { href: facebookHref, label: "Facebook", Icon: FacebookIcon },
    { href: instagramHref, label: "Instagram", Icon: InstagramIcon },
    { href: whatsappHref, label: "WhatsApp", Icon: WhatsAppIcon },
  ] as const;

  const pathname = usePathname();
  const isCurrent = (href: string) =>
    href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`);

  const closeMenu = () => setMenuOpen(false);

  return (
    <header className="sticky top-0 z-50 h-0 px-4 sm:px-8">
      <a
        href="#continut"
        className="sr-only focus:not-sr-only focus:absolute focus:left-6 focus:top-4 focus:rounded-full focus:bg-white focus:px-5 focus:py-3 focus:text-[#22251c]"
      >
        Sari la conținut
      </a>
      <div
        data-hero-reveal
        className="mx-auto flex max-w-7xl items-start justify-between gap-3 pt-[var(--site-header-top)] md:grid md:grid-cols-[1fr_auto_1fr] md:items-start md:gap-3"
      >
        <Link
          href="/"
          aria-label={`${CLUB_NAME} — acasă`}
          className="z-10 flex size-[var(--site-header-logo-size)] shrink-0 items-center justify-center rounded-full transition hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white md:hidden"
        >
          <Logo className="size-[var(--site-header-logo-size)]" priority />
        </Link>

        <nav
          aria-label="Navigare principală"
          className="site-header-glass hidden min-h-14 w-fit max-w-full items-center gap-1 justify-self-start rounded-full px-2 text-white sm:gap-2 sm:px-3 md:flex"
        >
          {mainLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              aria-current={isCurrent(link.href) ? "page" : undefined}
              className="rounded-full px-3 py-2 text-xs font-medium text-white/90 transition hover:bg-white/15 hover:text-white focus-visible:outline-2 focus-visible:outline-white lg:text-sm"
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <Link
          href="/"
          aria-label={`${CLUB_NAME} — acasă`}
          className="z-10 hidden size-[var(--site-header-logo-size)] shrink-0 items-center justify-center rounded-full transition hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white md:flex"
        >
          <Logo className="size-[var(--site-header-logo-size)]" priority />
        </Link>

        <div className="site-header-glass hidden min-h-14 w-fit items-center justify-self-end gap-0.5 rounded-full px-1.5 text-white sm:gap-1 sm:px-2 md:flex">
          <Link
            href="/contact"
            aria-current={isCurrent("/contact") ? "page" : undefined}
            className="rounded-full px-3 py-2 text-xs font-medium text-white/90 transition hover:bg-white/15 hover:text-white focus-visible:outline-2 focus-visible:outline-white lg:text-sm"
          >
            Contact
          </Link>
          <span aria-hidden className="h-5 w-px bg-white/25" />
          <div className="flex items-center gap-0.5" aria-label="Rețele sociale">
            {socialActions.map(({ href, label, Icon }) => (
              <a
                key={label}
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={label}
                className="flex size-10 items-center justify-center rounded-full text-white transition hover:bg-white/15 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white sm:size-11"
              >
                <Icon className="size-5" />
              </a>
            ))}
          </div>
        </div>

        <Dialog.Root open={menuOpen} onOpenChange={setMenuOpen}>
          <Dialog.Trigger
            aria-label="Deschide meniul"
            className="site-header-glass flex size-11 shrink-0 items-center justify-center rounded-full text-white md:hidden"
          >
            <Menu className="size-5" aria-hidden strokeWidth={1.75} />
          </Dialog.Trigger>
          <Dialog.Portal>
            <Dialog.Backdrop className="bg-[#1b271d]/60 backdrop-blur-md motion-reduce:transition-none" />
            <Dialog.Popup
              className={cn(
                "site-mobile-menu-panel fixed inset-0 z-modal h-dvh w-auto max-w-none translate-x-0 translate-y-0 overflow-x-hidden overflow-y-auto",
                "rounded-none border-0 bg-[#f1f0e8] p-0 text-[#283025] shadow-none outline-none",
                "transition-[clip-path,opacity] duration-500 ease-[cubic-bezier(.22,1,.36,1)]",
                "data-[starting-style]:scale-100 data-[ending-style]:scale-100",
                "motion-reduce:transition-none",
              )}
            >
              <Dialog.Title className="sr-only">Meniu principal</Dialog.Title>
              <Dialog.Description className="sr-only">Navighează între paginile {CLUB_NAME}.</Dialog.Description>
              <CaveBackdrop variant="ceiling" bats className="-right-24 -top-5 h-72 w-96 text-[#617452] opacity-30" />
              <div className="relative flex min-h-full flex-col px-6 pb-[max(1.5rem,env(safe-area-inset-bottom))] pt-[max(1.25rem,env(safe-area-inset-top))] sm:px-10">
                <div className="flex items-center justify-between gap-4">
                  <div className="flex min-w-0 items-center gap-3">
                    <Logo className="size-[var(--site-header-logo-size)] shrink-0" />
                    <p className="text-[10px] font-bold uppercase leading-4 tracking-[.18em] text-[#596a52]">
                      Clubul de Speologie
                      <br />
                      Cristal Oradea
                    </p>
                  </div>
                  <Dialog.Close
                    aria-label="Închide meniul"
                    className="size-12 border-[#adb8a4] bg-transparent text-[#283025] hover:bg-[#dfe6d6] focus-visible:ring-[#283025]"
                  >
                    <X className="size-5" aria-hidden strokeWidth={1.75} />
                  </Dialog.Close>
                </div>

                <nav data-menu-nav aria-label="Navigare mobilă" className="mt-10 sm:mt-12">
                  <p className="text-xs font-bold uppercase tracking-[.22em] text-[#78896b]">Explorează</p>
                  <ol className="mt-4 border-t border-[#cbd4c1]">
                    {mainLinks.map((link, index) => (
                      <li
                        key={link.href}
                        data-menu-item
                        style={{ transitionDelay: `${120 + index * 55}ms` }}
                        className="border-b border-[#cbd4c1]"
                      >
                        <Link
                          href={link.href}
                          aria-current={isCurrent(link.href) ? "page" : undefined}
                          onClick={closeMenu}
                          className="group flex min-h-16 items-center gap-4 py-2 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#293328]"
                        >
                          <span className="w-6 shrink-0 self-center text-[10px] font-bold tracking-[.12em] text-[#8b9b7f]">0{index + 1}</span>
                          <span className={cn(
                            "flex-1 text-[clamp(1.9rem,7.5vw,3.4rem)] font-semibold leading-[1.05] tracking-[-.065em] transition-[transform,color] duration-300 group-hover:translate-x-1",
                            isCurrent(link.href) ? "text-[#617a50]" : "text-[#283025] group-hover:text-[#617a50]",
                          )}>
                            {link.label}
                          </span>
                          <span aria-hidden className="text-2xl text-[#91a287] transition-transform duration-300 group-hover:translate-x-1">↗</span>
                        </Link>
                      </li>
                    ))}
                  </ol>
                </nav>

                <div data-menu-item data-menu-footer style={{ transitionDelay: "420ms" }} className="relative mt-auto pt-24">
                  <div data-menu-drawing aria-hidden className="pointer-events-none absolute -left-6 -right-6 top-0 h-24">
                    <CaveBackdrop variant="floor" className="inset-0 size-full text-[#617452] opacity-40" />
                  </div>
                  <Link
                    href="/contact"
                    aria-current={isCurrent("/contact") ? "page" : undefined}
                    onClick={closeMenu}
                    className="flex min-h-14 items-center justify-between gap-4 rounded-full bg-[#29372c] px-6 text-sm font-bold text-white transition hover:bg-[#4c6248] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#29372c]"
                  >
                    Hai să vorbim <span aria-hidden className="text-xl font-normal">↗</span>
                  </Link>
                  <div className="mt-7 flex items-center justify-between gap-4 border-t border-[#cbd4c1] pt-5">
                    <p className="text-[10px] font-bold uppercase leading-5 tracking-[.16em] text-[#71816b]">
                      Sub munte,
                      <br />
                      împreună.
                    </p>
                    <div className="flex items-center gap-2" aria-label="Rețele sociale">
                      {socialActions.map(({ href, label, Icon }) => (
                        <a
                          key={label}
                          href={href}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label={label}
                          className="flex size-10 items-center justify-center rounded-full border border-[#b9c5b0] text-[#40543d] transition hover:bg-[#dfe6d6] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#293328]"
                        >
                          <Icon className="size-4" />
                        </a>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </Dialog.Popup>
          </Dialog.Portal>
        </Dialog.Root>
      </div>
    </header>
  );
}
