import Link from "next/link";
import { FacebookIcon, InstagramIcon, WhatsAppIcon } from "./icons";
import { CLUB_NAME } from "@/lib/club";
import type { SiteNavLink } from "@/lib/site-nav";
import { Logo } from "./Logo";

export type HomeFooterProps = {
  footerNav: readonly SiteNavLink[];
  facebookHref: string;
  instagramHref: string;
  whatsappHref: string;
};

export function HomeFooter({
  footerNav,
  facebookHref,
  instagramHref,
  whatsappHref,
}: HomeFooterProps) {
  const socialActions = [
    { href: facebookHref, label: "Facebook", Icon: FacebookIcon },
    { href: instagramHref, label: "Instagram", Icon: InstagramIcon },
    { href: whatsappHref, label: "WhatsApp", Icon: WhatsAppIcon },
  ] as const;

  return (
    <footer className="w-full overflow-x-clip bg-[#293126] px-5 py-14 text-white sm:px-8 sm:py-20">
      <div className="mx-auto max-w-7xl">
        <div className="grid gap-12 border-b border-white/20 pb-14 lg:grid-cols-[1.2fr_.8fr] lg:items-end">
          <div data-home-reveal>
            <p className="text-xs font-bold uppercase tracking-[.2em] text-[#dce1b0]">Ne vedem la următoarea ieșire</p>
            <h2 className="mt-5 max-w-[13ch] text-5xl font-semibold leading-[.98] tracking-[-.07em] sm:text-7xl">
              Hai să descoperim ce e dincolo.
            </h2>
          </div>
          <div data-home-reveal className="lg:justify-self-end">
            <p className="max-w-sm text-base leading-7 text-white/70">
              Vrei să vii cu noi? Scrie-ne și îți spunem mai multe despre următoarele ture și despre cum
              te poți alătura clubului.
            </p>
            <Link
              href="/contact#mesaj"
              className="mt-7 inline-flex min-h-12 items-center rounded-full bg-[#e0e5ba] px-6 text-sm font-bold text-[#273023] transition hover:bg-white"
            >
              Scrie-ne <span aria-hidden className="ml-5">↗</span>
            </Link>
          </div>
        </div>

        <div className="flex flex-col justify-between gap-8 pt-8 sm:flex-row sm:items-end">
          <div data-home-reveal className="flex flex-col gap-4">
            <Link
              href="/"
              aria-label={`${CLUB_NAME} — acasă`}
              className="inline-flex w-fit transition hover:opacity-90"
            >
              <Logo className="size-[100px]" />
            </Link>
            <p className="text-sm text-white/60">{CLUB_NAME}</p>
            <div className="flex flex-wrap items-center gap-2" aria-label="Rețele sociale">
              {socialActions.map(({ href, label, Icon }) => (
                <a
                  key={label}
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={label}
                  className="flex size-10 items-center justify-center rounded-full border border-white/20 text-white/80 transition hover:border-white/35 hover:bg-white/10 hover:text-white"
                >
                  <Icon className="size-5" />
                </a>
              ))}
            </div>
          </div>
          <nav
            aria-label="Navigare subsol"
            className="flex max-w-md flex-wrap gap-x-6 gap-y-3 text-sm text-white/80 sm:max-w-none sm:justify-end"
          >
            {footerNav.map((link) =>
              link.external ? (
                <a
                  key={link.href}
                  href={link.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-white"
                >
                  {link.label}
                </a>
              ) : (
                <Link key={link.href} href={link.href} className="hover:text-white">
                  {link.label}
                </Link>
              ),
            )}
          </nav>
        </div>

        <p className="mt-12 text-xs text-white/45">© {new Date().getFullYear()} {CLUB_NAME}</p>
      </div>
    </footer>
  );
}
