"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import {
  PAGINA_HERO_SECTION_HEADER_PATHS,
  PAGINA_HERO_SECTION_LIST_PATHS,
  type PaginaHeroSectionSlug,
} from "@/lib/pagini-hero";

type AdminSectionTabsProps = {
  section: PaginaHeroSectionSlug;
};

export function AdminSectionTabs({ section }: AdminSectionTabsProps) {
  const pathname = usePathname();
  const listHref = PAGINA_HERO_SECTION_LIST_PATHS[section];
  const headerHref = PAGINA_HERO_SECTION_HEADER_PATHS[section];
  const onHeader = pathname === headerHref;

  const tabs = [
    {
      href: listHref,
      label: section === "contact" ? "Pagină" : "Conținut",
      active: !onHeader,
    },
    { href: headerHref, label: "Header pagină", active: onHeader },
  ] as const;

  return (
    <nav
      aria-label="Subsecțiuni"
      className="flex flex-wrap gap-2 border-b border-border/60 pb-4"
    >
      {tabs.map((tab) => (
        <Link
          key={tab.href}
          href={tab.href}
          className={cn(
            "inline-flex items-center rounded-full px-4 py-1.5 text-sm transition-colors",
            tab.active
              ? "bg-foreground/10 font-medium text-foreground ring-1 ring-border/60"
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
