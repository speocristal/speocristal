"use client";

import { type FormEvent, useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Container } from "./Container";
import { FacebookIcon, InstagramIcon, YoutubeIcon } from "./icons";
import { Logo } from "./Logo";
import { CLUB_SOCIAL } from "./social-links";

const SOCIAL = [
  {
    href: CLUB_SOCIAL.facebook,
    label: "Facebook",
    icon: FacebookIcon,
  },
  {
    href: CLUB_SOCIAL.instagram,
    label: "Instagram",
    icon: InstagramIcon,
  },
  {
    href: "https://youtube.com",
    label: "YouTube",
    icon: YoutubeIcon,
  },
] as const;

function NewsletterForm() {
  const [submitted, setSubmitted] = useState(false);

  const onSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSubmitted(true);
  };

  if (submitted) {
    return (
      <p className="rounded-2xl bg-paper-200 px-4 py-3 text-sm text-ink-800">
        Mulțumim. Te anunțăm când avem locuri la următoarea ieșire.
      </p>
    );
  }

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-3">
      <label htmlFor="newsletter-email" className="text-sm text-ink-600">
        Newsletter · actualizări, fără spam
      </label>
      <div className="flex flex-col gap-2 sm:flex-row">
        <input
          id="newsletter-email"
          name="email"
          type="email"
          required
          autoComplete="email"
          placeholder="adresa ta de e-mail"
          className="h-11 flex-1 rounded-full border border-ink-900/12 bg-paper-50 px-4 text-sm text-ink-900 placeholder:text-ink-500 outline-none focus-visible:ring-2 focus-visible:ring-ink-900"
        />
        <Button type="submit">Mă înscriu</Button>
      </div>
    </form>
  );
}

export function Footer() {
  return (
    <footer className="border-t border-ink-900/8 bg-paper-100 py-16">
      <Container>
        <div className="grid gap-12 md:grid-cols-2 lg:grid-cols-4">
          <div>
            <Link
              href="/#acasa"
              className="inline-flex items-center text-ink-900 transition-opacity hover:opacity-80"
            >
              <Logo className="size-16" />
            </Link>
            <p className="mt-4 max-w-xs text-sm leading-7 text-ink-600">
              Un club de speologie mai atent. Oradea · Munții Apuseni.
            </p>
          </div>

          <div>
            <h2 className="text-xs font-medium tracking-[0.18em] text-ink-500 uppercase">
              Navigare
            </h2>
            <ul className="mt-4 space-y-2 text-sm">
              <li>
                <Link href="/#expeditii" className="text-ink-700 hover:text-ink-900">
                  Expediții
                </Link>
              </li>
              <li>
                <Link href="/#intrebari" className="text-ink-700 hover:text-ink-900">
                  Întrebări
                </Link>
              </li>
              <li>
                <Link href="/pesteri" className="text-ink-700 hover:text-ink-900">
                  Peșteri
                </Link>
              </li>
              <li>
                <Link href="/istorie" className="text-ink-700 hover:text-ink-900">
                  Despre noi
                </Link>
              </li>
              <li>
                <Link href="/noutati" className="text-ink-700 hover:text-ink-900">
                  Noutăți
                </Link>
              </li>
              <li>
                <Link href="/contact" className="text-ink-700 hover:text-ink-900">
                  Contact
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h2 className="text-xs font-medium tracking-[0.18em] text-ink-500 uppercase">
              Cine suntem
            </h2>
            <address className="mt-4 space-y-2 text-sm leading-7 text-ink-700 not-italic">
              <p>Clubul de Speologie Cristal Oradea</p>
              <p>Oradea, România</p>
              <p>
                <a
                  href="mailto:contact@speocristal.ro"
                  className="hover:text-ink-900"
                >
                  contact@speocristal.ro
                </a>
              </p>
            </address>
            <div className="mt-4 flex gap-3">
              {SOCIAL.map((item) => {
                const Icon = item.icon;

                return (
                  <a
                    key={item.label}
                    href={item.href}
                    target="_blank"
                    rel="noreferrer"
                    aria-label={item.label}
                    className="inline-flex size-10 items-center justify-center rounded-full border border-ink-900/12 text-ink-700 transition-colors hover:border-ink-900 hover:text-ink-900"
                  >
                    <Icon />
                  </a>
                );
              })}
            </div>
          </div>

          <div>
            <NewsletterForm />
          </div>
        </div>

        <p className="mt-12 border-t border-ink-900/8 pt-6 text-xs text-ink-500">
          © {new Date().getFullYear()} · Clubul de Speologie Cristal Oradea · Un club cu
          grijă publică
        </p>
      </Container>
    </footer>
  );
}
