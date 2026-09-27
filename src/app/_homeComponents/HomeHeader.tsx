"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X } from "lucide-react";
import { FacebookIcon, InstagramIcon, WhatsAppIcon } from "./icons";
import { Logo } from "./Logo";
import { useClubSocial } from "@/app/_components/ClubSocialProvider";
import { Dialog } from "@/components/ui/dialog";
import { cn } from "@/lib/utils";

const mainLinks = [
  { href: "/", label: "Acasă" },
  { href: "/istorie", label: "Despre noi" },
  { href: "/pesteri", label: "Peșteri" },
  { href: "/noutati", label: "Noutăți" },
  { href: "/evenimente", label: "Evenimente" },
] as const;

const menuLinks = [...mainLinks, { href: "/contact", label: "Contact" }] as const;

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
    <header className={cn("sticky top-0 h-0 px-4 sm:px-8", menuOpen ? "z-[110]" : "z-50")}>
      <a
        href="#continut"
        className="sr-only focus:not-sr-only focus:absolute focus:left-6 focus:top-4 focus:rounded-full focus:bg-white focus:px-5 focus:py-3 focus:text-[#22251c]"
      >
        Sari la conținut
      </a>
      <div
        data-hero-reveal
        className="mx-auto flex max-w-7xl items-start justify-between gap-3 pt-4 sm:pt-6 md:grid md:grid-cols-[1fr_auto_1fr] md:items-start md:gap-3"
      >
        <Link
          href="/"
          aria-label="Club Speologic Cristal — acasă"
          className="z-10 flex size-14 shrink-0 items-center justify-center rounded-full transition hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white md:hidden"
        >
          <Logo className="size-14" priority />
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
          aria-label="Club Speologic Cristal — acasă"
          className="z-10 hidden size-20 shrink-0 items-center justify-center rounded-full transition hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white md:flex"
        >
          <Logo className="size-20" priority />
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
          {menuOpen ? (
            <Dialog.Close
              aria-label="Închide meniul"
              className="site-header-glass flex size-11 shrink-0 items-center justify-center rounded-full border-white/26 text-white hover:bg-white/10 md:hidden"
            >
              <X className="size-5" aria-hidden strokeWidth={1.75} />
            </Dialog.Close>
          ) : (
            <Dialog.Trigger
              aria-label="Deschide meniul"
              className="site-header-glass flex size-11 shrink-0 items-center justify-center rounded-full text-white md:hidden"
            >
              <Menu className="size-5" aria-hidden strokeWidth={1.75} />
            </Dialog.Trigger>
          )}
          <Dialog.Portal>
            <Dialog.Backdrop className="bg-[#283025]/95 backdrop-blur-md" />
            <Dialog.Popup
              className={cn(
                "fixed inset-0 z-modal flex h-dvh w-full max-w-none translate-x-0 translate-y-0 flex-col",
                "rounded-none border-0 bg-[#283025] p-0 text-white shadow-none outline-none",
                "transition-opacity duration-300",
                "data-[starting-style]:scale-100 data-[ending-style]:scale-100",
                "data-[starting-style]:opacity-0 data-[ending-style]:opacity-0",
              )}
            >
              <nav
                aria-label="Navigare mobilă"
                className="flex flex-1 flex-col justify-start gap-0 overflow-y-auto px-4 pb-6 pt-[calc(1rem+3.5rem+0.75rem)] sm:px-8 sm:pt-[calc(1.5rem+3.5rem+0.75rem)]"
              >
                {menuLinks.map((link) => (
                  <Link
                    key={link.href}
                    href={link.href}
                    aria-current={isCurrent(link.href) ? "page" : undefined}
                    onClick={closeMenu}
                    className={cn(
                      "rounded-xl px-1 py-2.5 text-xl font-semibold tracking-[-.03em] transition sm:text-[1.35rem]",
                      isCurrent(link.href) ? "text-[#e0e5ba]" : "text-white hover:text-[#dce1b0]",
                    )}
                  >
                    {link.label}
                  </Link>
                ))}
                <div className="mt-auto border-t border-white/15 pt-6">
                <p className="text-xs leading-6 text-white/65 sm:text-sm">
                  Explorăm peșteri, învățăm împreună și descoperim lumea subterană din Oradea.
                </p>
                <Link
                  href="/contact"
                  onClick={closeMenu}
                  className="mt-4 inline-flex min-h-10 w-full items-center justify-center rounded-full bg-[#e0e5ba] px-5 text-xs font-bold text-[#273023] transition hover:bg-white sm:w-auto sm:text-sm"
                >
                  Contactează-ne <span aria-hidden className="ml-2">↗</span>
                </Link>
                <div className="mt-5 flex flex-wrap items-center gap-2" aria-label="Rețele sociale">
                  {socialActions.map(({ href, label, Icon }) => (
                    <a
                      key={label}
                      href={href}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={label}
                      className="flex size-10 items-center justify-center rounded-full border border-white/20 text-white transition hover:bg-white/10"
                    >
                      <Icon className="size-4" />
                    </a>
                  ))}
                </div>
                <p className="mt-5 text-[11px] text-white/45">Club Speologic Cristal · Oradea</p>
                </div>
              </nav>
            </Dialog.Popup>
          </Dialog.Portal>
        </Dialog.Root>
      </div>
    </header>
  );
}
