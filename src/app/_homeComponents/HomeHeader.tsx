"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { FacebookIcon, InstagramIcon, WhatsAppIcon } from "./icons";
import { Logo } from "./Logo";
import { useClubSocial } from "@/app/_components/ClubSocialProvider";

const mainLinks = [
  { href: "/", label: "Acasă" },
  { href: "/istorie", label: "Istorie" },
  { href: "/pesteri", label: "Peșteri" },
  { href: "/noutati", label: "Noutăți" },
  { href: "/evenimente", label: "Evenimente" },
] as const;

const menuLinks = [...mainLinks, { href: "/contact", label: "Contact" }] as const;

export function HomeHeader() {
  const { facebookHref, instagramHref, whatsappHref } = useClubSocial();
  const socialActions = [
    { href: facebookHref, label: "Facebook", Icon: FacebookIcon },
    { href: instagramHref, label: "Instagram", Icon: InstagramIcon },
    { href: whatsappHref, label: "WhatsApp", Icon: WhatsAppIcon },
  ] as const;

  const pathname = usePathname();
  const isCurrent = (href: string) =>
    href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`);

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
        className="mx-auto grid max-w-7xl grid-cols-[1fr_auto_1fr] items-start gap-2 pt-4 sm:gap-3 sm:pt-6"
      >
        <nav
          aria-label="Navigare principală"
          className="site-header-glass flex min-h-14 w-fit max-w-full items-center gap-1 justify-self-start rounded-full px-2 text-white sm:gap-2 sm:px-3"
        >
          <div className="hidden items-center md:flex">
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
          </div>
          <details className="group relative md:hidden">
            <summary className="flex h-10 cursor-pointer list-none items-center rounded-full px-3 text-xs font-semibold marker:hidden">
              Meniu <span aria-hidden className="ml-2 transition group-open:rotate-180">⌄</span>
            </summary>
            <div className="site-header-glass site-header-glass-menu absolute left-0 top-12 z-20 grid min-w-44 gap-1 rounded-2xl p-2 shadow-xl">
              {menuLinks.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  aria-current={isCurrent(link.href) ? "page" : undefined}
                  onClick={(event) => event.currentTarget.closest("details")?.removeAttribute("open")}
                  className="rounded-xl px-3 py-2 text-sm text-white hover:bg-white/15"
                >
                  {link.label}
                </Link>
              ))}
            </div>
          </details>
        </nav>

        <Link
          href="/"
          aria-label="Club Speologic Cristal — acasă"
          className="z-10 flex size-20 shrink-0 items-center justify-center rounded-full transition hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
        >
          <Logo className="size-20" priority />
        </Link>

        <div className="site-header-glass flex min-h-14 w-fit items-center justify-self-end gap-0.5 rounded-full px-1.5 text-white sm:gap-1 sm:px-2">
          <Link
            href="/contact"
            aria-current={isCurrent("/contact") ? "page" : undefined}
            className="hidden rounded-full px-3 py-2 text-xs font-medium text-white/90 transition hover:bg-white/15 hover:text-white focus-visible:outline-2 focus-visible:outline-white md:inline-flex lg:text-sm"
          >
            Contact
          </Link>
          <span aria-hidden className="hidden h-5 w-px bg-white/25 md:block" />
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
      </div>
    </header>
  );
}
