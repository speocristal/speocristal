"use client";

import { useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu } from "lucide-react";
import { FacebookIcon, InstagramIcon, WhatsAppIcon } from "./icons";
import { Logo } from "./Logo";
import { useClubSocial } from "@/app/_components/ClubSocialProvider";
import { CLUB_NAME } from "@/lib/club";
import { REDIRECTIONEAZA_SPEOCRISTAL_URL } from "@/lib/redirectioneaza";
import { useSiteNav } from "@/app/_components/SiteNavProvider";
import { cn } from "@/lib/utils";

// Meniul mobil (Base UI Dialog, ~24 KB gzip) se încarcă la prima atingere, nu la încărcarea paginii.
const loadMobileMenu = () => import("./HomeMobileMenu");
const HomeMobileMenu = dynamic(loadMobileMenu, { ssr: false });

export function HomeHeader() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [menuMounted, setMenuMounted] = useState(false);
  const { mainNav } = useSiteNav();
  const mobileNavLinks = [...mainNav, { href: "/contact", label: "Contact" }] as const;
  const { facebookHref, instagramHref, whatsappHref } = useClubSocial();
  const socialActions = [
    { href: facebookHref, label: "Facebook", Icon: FacebookIcon },
    { href: instagramHref, label: "Instagram", Icon: InstagramIcon },
    { href: whatsappHref, label: "WhatsApp", Icon: WhatsAppIcon },
  ] as const;

  const pathname = usePathname();
  const isCurrent = (href: string) =>
    href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`);

  const preloadMenu = () => {
    void loadMobileMenu();
  };
  const openMenu = () => {
    setMenuMounted(true);
    setMenuOpen(true);
  };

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
          {mainNav.map((link) => (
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

        <button
          type="button"
          aria-label="Deschide meniul"
          aria-haspopup="dialog"
          aria-expanded={menuOpen}
          onPointerDown={preloadMenu}
          onFocus={preloadMenu}
          onClick={openMenu}
          className={cn(
            "site-header-glass flex size-11 shrink-0 items-center justify-center rounded-full text-white lg:hidden",
            menuOpen && "pointer-events-none invisible",
          )}
        >
          <Menu className="size-5" aria-hidden strokeWidth={1.75} />
        </button>
        {menuMounted ? (
          <HomeMobileMenu
            open={menuOpen}
            onOpenChange={setMenuOpen}
            mobileNavLinks={mobileNavLinks}
            socialActions={socialActions}
            isCurrent={isCurrent}
          />
        ) : null}
      </div>
    </header>
  );
}
