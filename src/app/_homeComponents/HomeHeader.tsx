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
import { REDIRECTIONEAZA_SPEOCRISTAL_URL } from "@/lib/redirectioneaza";
import { cn } from "@/lib/utils";
import { CaveBackdrop } from "@/components/ui/cave-backdrop";

const mainLinks = [
  { href: "/", label: "Acasă" },
  { href: "/istorie", label: "Despre noi" },
  { href: "/pesteri", label: "Peșteri" },
  { href: "/noutati", label: "Noutăți" },
  { href: "/evenimente", label: "Evenimente" },
] as const;

const mobileNavLinks = [...mainLinks, { href: "/contact", label: "Contact" }] as const;

const mobileHeaderTopClass =
  "top-[calc(var(--site-header-top)+env(safe-area-inset-top,0px))]";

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
        className="mx-auto flex max-w-7xl items-start justify-between gap-3 pt-[var(--site-header-top)] lg:grid lg:grid-cols-[1fr_auto_1fr] lg:items-start lg:gap-3"
      >
        <Link
          href="/"
          aria-label={`${CLUB_NAME} — acasă`}
          className={cn(
            "z-10 flex size-[var(--site-header-logo-size)] shrink-0 items-center justify-center rounded-full transition hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white lg:hidden",
            menuOpen && "pointer-events-none invisible",
          )}
        >
          <Logo className="size-[var(--site-header-logo-size)]" priority />
        </Link>

        <nav
          aria-label="Navigare principală"
          className="site-header-glass hidden min-h-14 w-fit max-w-full items-center gap-1 justify-self-start rounded-full px-2 text-white sm:gap-2 sm:px-3 lg:flex"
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
          className="z-10 hidden size-[var(--site-header-logo-size)] shrink-0 items-center justify-center rounded-full transition hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white lg:flex"
        >
          <Logo className="size-[var(--site-header-logo-size)]" priority />
        </Link>

        <div className="site-header-glass hidden min-h-14 w-fit items-center justify-self-end gap-0.5 rounded-full px-1.5 text-white sm:gap-1 sm:px-2 lg:flex">
          <a
            href={REDIRECTIONEAZA_SPEOCRISTAL_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="rounded-full px-3 py-2 text-xs font-medium text-white/90 transition hover:bg-white/15 hover:text-white focus-visible:outline-2 focus-visible:outline-white lg:text-sm"
          >
            Susține 3,5%
            <span className="sr-only"> (formular 230, se deschide într-o filă nouă)</span>
          </a>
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
            className={cn(
              "site-header-glass flex size-11 shrink-0 items-center justify-center rounded-full text-white lg:hidden",
              menuOpen && "pointer-events-none invisible",
            )}
          >
            <Menu className="size-5" aria-hidden strokeWidth={1.75} />
          </Dialog.Trigger>
          <Dialog.Portal>
            <Dialog.Backdrop className="bg-[#1b271d]/60 backdrop-blur-md motion-reduce:transition-none" />
            <Link
              href="/"
              aria-label={`${CLUB_NAME} — acasă`}
              onClick={closeMenu}
              className={cn(
                "fixed z-[calc(var(--z-index-modal)+1)] flex size-[var(--site-header-logo-size)] shrink-0 items-center justify-center rounded-full transition hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#283025] lg:hidden",
                "left-4 sm:left-8",
                mobileHeaderTopClass,
                !menuOpen && "pointer-events-none opacity-0",
              )}
            >
              <Logo className="size-[var(--site-header-logo-size)]" />
            </Link>
            <Dialog.Close
              aria-label="Închide meniul"
              className={cn(
                "fixed z-[calc(var(--z-index-modal)+1)] !size-11 shrink-0 lg:hidden",
                "border-[#adb8a4] !bg-[rgb(241_240_232/0.96)] !text-[#283025] shadow-sm backdrop-blur-sm",
                "hover:!bg-[#dfe6d6] focus-visible:!ring-[#283025]",
                "right-4 sm:right-8",
                mobileHeaderTopClass,
                !menuOpen && "pointer-events-none opacity-0",
              )}
            >
              <X className="size-5" aria-hidden strokeWidth={1.75} />
            </Dialog.Close>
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
              <div className="relative flex min-h-full flex-col pb-[max(1.5rem,env(safe-area-inset-bottom))]">
                <div
                  className={cn(
                    "flex items-center gap-3 px-4 sm:px-8",
                    "pt-[calc(var(--site-header-top)+env(safe-area-inset-top,0px))]",
                    "min-h-[calc(var(--site-header-top)+env(safe-area-inset-top,0px)+var(--site-header-logo-size))]",
                  )}
                >
                  <span
                    aria-hidden
                    className="size-[var(--site-header-logo-size)] shrink-0"
                  />
                  <p className="min-w-0 flex-1 text-[10px] font-bold uppercase leading-4 tracking-[.18em] text-[#596a52]">
                    Clubul de Speologie
                    <br />
                    Cristal Oradea
                  </p>
                  <span aria-hidden className="size-11 shrink-0" />
                </div>

                <nav
                  data-menu-nav
                  aria-label="Navigare mobilă"
                  className="mt-6 px-6 sm:mt-8 sm:px-10"
                >
                  <p className="text-xs font-bold uppercase tracking-[.22em] text-[#78896b]">Explorează</p>
                  <ol className="mt-4 border-t border-[#cbd4c1]">
                    {mobileNavLinks.map((link, index) => (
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
                    <li
                      data-menu-item
                      style={{ transitionDelay: `${120 + mobileNavLinks.length * 55}ms` }}
                      className="border-b border-[#cbd4c1]"
                    >
                      <a
                        href={REDIRECTIONEAZA_SPEOCRISTAL_URL}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={closeMenu}
                        className="group flex min-h-16 items-center gap-4 py-2 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#293328]"
                      >
                        <span className="w-6 shrink-0 self-center text-[10px] font-bold tracking-[.12em] text-[#8b9b7f]">
                          0{mobileNavLinks.length + 1}
                        </span>
                        <span className="flex-1 text-[clamp(1.9rem,7.5vw,3.4rem)] font-semibold leading-[1.05] tracking-[-.065em] text-[#283025] transition-[transform,color] duration-300 group-hover:translate-x-1 group-hover:text-[#617a50]">
                          Susține 3,5%
                        </span>
                        <span aria-hidden className="text-2xl text-[#91a287] transition-transform duration-300 group-hover:translate-x-1">↗</span>
                        <span className="sr-only"> (formular 230, se deschide într-o filă nouă)</span>
                      </a>
                    </li>
                  </ol>
                </nav>

                <div data-menu-item data-menu-footer style={{ transitionDelay: `${120 + (mobileNavLinks.length + 1) * 55}ms` }} className="relative z-10 mt-auto px-6 pt-20 sm:px-10 sm:pt-24">
                  <div data-menu-drawing aria-hidden className="pointer-events-none absolute -left-6 -right-6 -top-14 h-24 sm:-top-16">
                    <CaveBackdrop variant="floor" className="inset-0 size-full text-[#617452] opacity-40" />
                  </div>
                  <div className="relative z-10 flex items-center justify-between gap-4 border-t border-[#cbd4c1] pt-5">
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
