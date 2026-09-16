"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { useOverHero } from "@/hooks/useScrolled";
import { cn } from "@/lib/utils";
import { NAV_LINKS } from "./data";
import { Logo } from "./Logo";

export function Header() {
  const pathname = usePathname();
  const overHero = useOverHero();
  const onHero = pathname === "/" && overHero;
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header
      className={cn(
        "fixed top-0 z-header w-full transition-colors duration-300",
        onHero ? "bg-transparent" : "bg-paper-50",
      )}
    >
      <a
        href="#continut"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-3 focus:z-10 focus:rounded-full focus:bg-ink-900 focus:px-4 focus:py-2 focus:text-sm focus:text-paper-50"
      >
        Sari la conținut
      </a>
      <div className="mx-auto flex h-20 max-w-6xl items-center justify-between gap-4 px-5 sm:px-8 lg:px-10">
        <Link
          href="/#acasa"
          className="flex items-center transition-opacity hover:opacity-80"
        >
          <Logo className="size-16" priority />
        </Link>

        <nav aria-label="Principal" className="hidden items-center gap-8 lg:flex">
          {NAV_LINKS.map((link) => (
            <Link
              key={`${link.href}-${link.label}`}
              href={link.href}
              className={cn(
                "text-sm transition-colors",
                onHero
                  ? "text-white/85 hover:text-white"
                  : "text-ink-700 hover:text-ink-900",
              )}
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="hidden lg:block">
          <Button href="/#contact" size="sm">
            Alătură-te
          </Button>
        </div>

        <Dialog.Root open={menuOpen} onOpenChange={setMenuOpen}>
          <Dialog.Trigger
            aria-label="Deschide meniul"
            className={cn(
              "inline-flex size-10 items-center justify-center rounded-full lg:hidden",
              onHero
                ? "border border-white/25 bg-white/10 text-white"
                : "border border-ink-900/12 bg-paper-50 text-ink-900",
            )}
          >
            <svg viewBox="0 0 20 20" fill="none" aria-hidden className="size-5">
              <path
                d="M4 6h12M4 10h12M4 14h12"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
              />
            </svg>
          </Dialog.Trigger>
          <Dialog.Portal>
            <Dialog.Backdrop />
            <Dialog.Popup className="max-w-sm p-6">
              <div className="mb-6 flex items-center justify-between">
                <Dialog.Title className="text-lg">Meniu</Dialog.Title>
                <Dialog.Close aria-label="Închide meniul">
                  <span aria-hidden className="text-xl leading-none">
                    ×
                  </span>
                </Dialog.Close>
              </div>
              <nav aria-label="Mobil" className="flex flex-col gap-4">
                {NAV_LINKS.map((link) => (
                  <Link
                    key={`mobile-${link.href}-${link.label}`}
                    href={link.href}
                    className="text-base text-ink-900 hover:text-ink-600"
                    onClick={() => setMenuOpen(false)}
                  >
                    {link.label}
                  </Link>
                ))}
              </nav>
              <Button
                className="mt-8 w-full"
                href="/#contact"
                onClick={() => setMenuOpen(false)}
              >
                Alătură-te
              </Button>
            </Dialog.Popup>
          </Dialog.Portal>
        </Dialog.Root>
      </div>
    </header>
  );
}
