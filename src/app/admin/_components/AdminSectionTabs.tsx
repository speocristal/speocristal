"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import {
  ACASA_ADMIN_FAQ_PATH,
  ACASA_ADMIN_SPONSORI_PATH,
  PAGINA_HERO_SECTION_HEADER_PATHS,
  PAGINA_HERO_SECTION_LIST_PATHS,
  type PaginaHeroSectionSlug,
} from "@/lib/pagini-hero";
import { ISTORIE_ADMIN_DESCRIERE_PATH } from "@/lib/istorie";

type AdminSectionTabsProps = {
  section: PaginaHeroSectionSlug;
  className?: string;
};

const CONTACT_MESSAGES_HREF = "/admin/contact/mesaje";

export function AdminSectionTabs({ section, className }: AdminSectionTabsProps) {
  const pathname = usePathname();
  const listHref = PAGINA_HERO_SECTION_LIST_PATHS[section];
  const headerHref = PAGINA_HERO_SECTION_HEADER_PATHS[section];
  const onHeader = pathname === headerHref;
  const onContactMessages =
    section === "contact" && pathname === CONTACT_MESSAGES_HREF;
  const onContactPage = section === "contact" && pathname === listHref;
  const onIstorieDescriere =
    section === "istorie" && pathname === ISTORIE_ADMIN_DESCRIERE_PATH;
  const onIstorieCronologie =
    section === "istorie" &&
    !onHeader &&
    !onIstorieDescriere &&
    pathname.startsWith("/admin/istorie");
  const onListContent =
    section !== "contact" &&
    section !== "acasa" &&
    section !== "istorie" &&
    !onHeader &&
    pathname.startsWith(listHref);

  const tabs =
    section === "contact"
      ? ([
          { href: headerHref, label: "Header pagină", active: onHeader },
          { href: listHref, label: "Pagină", active: onContactPage },
          {
            href: CONTACT_MESSAGES_HREF,
            label: "Mesaje",
            active: onContactMessages,
          },
        ] as const)
      : section === "acasa"
        ? ([
            { href: headerHref, label: "Hero", active: onHeader },
            {
              href: ACASA_ADMIN_FAQ_PATH,
              label: "FAQ",
              active: pathname === ACASA_ADMIN_FAQ_PATH,
            },
            {
              href: ACASA_ADMIN_SPONSORI_PATH,
              label: "Sponsori",
              active: pathname === ACASA_ADMIN_SPONSORI_PATH,
            },
          ] as const)
        : section === "istorie"
          ? ([
              { href: headerHref, label: "Header pagină", active: onHeader },
              {
                href: ISTORIE_ADMIN_DESCRIERE_PATH,
                label: "Descriere",
                active: onIstorieDescriere,
              },
              {
                href: listHref,
                label: "Cronologie",
                active: onIstorieCronologie,
              },
            ] as const)
          : ([
              { href: headerHref, label: "Header pagină", active: onHeader },
              {
                href: listHref,
                label: "Conținut",
                active: onListContent,
              },
            ] as const);

  return (
    <nav
      aria-label="Subsecțiuni"
      className={cn("flex flex-wrap gap-2", className)}
    >
      {tabs.map((tab) => (
        <Link
          key={tab.href}
          href={tab.href}
          className={cn(
            "admin-section-tab inline-flex items-center px-4 py-1.5 text-sm transition-colors",
            tab.active
              ? "admin-nav-pill bg-foreground/10 font-medium text-foreground ring-1 ring-border/60"
              : "text-muted-foreground hover:bg-muted/60 hover:text-foreground",
          )}
          aria-current={tab.active ? "page" : undefined}
        >
          {tab.label}
        </Link>
      ))}
    </nav>
  );
}
