"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BookOpenIcon,
  LayoutDashboardIcon,
  MailIcon,
  MountainIcon,
  NewspaperIcon,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useAdminContentCounts } from "./AdminCountsContext";

const LINKS = [
  {
    href: "/admin",
    label: "Panou",
    Icon: LayoutDashboardIcon,
    match: (path: string) => path === "/admin",
    countKey: null as null,
  },
  {
    href: "/admin/noutati",
    label: "Noutăți",
    Icon: NewspaperIcon,
    match: (path: string) => path.startsWith("/admin/noutati"),
    countKey: "noutati" as const,
  },
  {
    href: "/admin/pesteri",
    label: "Peșteri",
    Icon: MountainIcon,
    match: (path: string) => path.startsWith("/admin/pesteri"),
    countKey: "pesteri" as const,
  },
  {
    href: "/admin/istorie",
    label: "Istorie",
    Icon: BookOpenIcon,
    match: (path: string) => path.startsWith("/admin/istorie"),
    countKey: "istorie" as const,
  },
  {
    href: "/admin/contact",
    label: "Contact",
    Icon: MailIcon,
    match: (path: string) => path.startsWith("/admin/contact"),
    countKey: null as null,
  },
] as const;

export function AdminNavPills() {
  const pathname = usePathname();
  const counts = useAdminContentCounts();

  return (
    <nav aria-label="Secțiuni admin" className="flex flex-wrap gap-2">
      {LINKS.map((link) => {
        const active = link.match(pathname);
        const count =
          link.countKey && counts ? counts[link.countKey] : null;

        return (
          <Link
            key={link.href}
            href={link.href}
            className={cn(
              "inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-sm transition-colors",
              active
                ? "bg-foreground font-medium text-background"
                : "border border-border/60 bg-card text-muted-foreground hover:text-foreground",
            )}
            aria-current={active ? "page" : undefined}
          >
            <link.Icon className="size-4 shrink-0" aria-hidden />
            {link.label}
            {count !== null ? (
              <span
                className={cn(
                  "inline-flex min-w-5 items-center justify-center rounded-full px-1.5 py-0.5 text-[11px] font-semibold tabular-nums",
                  active
                    ? "bg-background/20 text-background"
                    : "bg-muted text-muted-foreground",
                )}
              >
                {count}
              </span>
            ) : null}
          </Link>
        );
      })}
    </nav>
  );
}
