"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

const LINKS = [
  { href: "/admin", label: "Panou", match: (path: string) => path === "/admin" },
  {
    href: "/admin/noutati",
    label: "Noutăți",
    match: (path: string) => path.startsWith("/admin/noutati"),
  },
  {
    href: "/admin/pesteri",
    label: "Peșteri",
    match: (path: string) => path.startsWith("/admin/pesteri"),
  },
  {
    href: "/admin/istorie",
    label: "Istorie",
    match: (path: string) => path.startsWith("/admin/istorie"),
  },
  {
    href: "/admin/contact",
    label: "Contact",
    match: (path: string) => path.startsWith("/admin/contact"),
  },
] as const;

export function AdminNavPills() {
  const pathname = usePathname();

  return (
    <nav aria-label="Secțiuni admin" className="flex flex-wrap gap-2">
      {LINKS.map((link) => {
        const active = link.match(pathname);

        return (
          <Link
            key={link.href}
            href={link.href}
            className={cn(
              "inline-flex items-center rounded-full px-4 py-1.5 text-sm transition-colors",
              active
                ? "bg-foreground font-medium text-background"
                : "border border-border/60 bg-card text-muted-foreground hover:text-foreground",
            )}
            aria-current={active ? "page" : undefined}
          >
            {link.label}
          </Link>
        );
      })}
    </nav>
  );
}
