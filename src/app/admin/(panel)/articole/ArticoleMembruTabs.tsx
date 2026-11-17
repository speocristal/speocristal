"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { ARTICOLE_MEMBRU_ADMIN_PATH } from "@/lib/articol-membru";

const STERSE_PATH = `${ARTICOLE_MEMBRU_ADMIN_PATH}/sterse`;

type ArticoleMembruTabsProps = {
  showSterseTab?: boolean;
  stersCount?: number;
  className?: string;
};

export function ArticoleMembruTabs({
  showSterseTab = false,
  stersCount = 0,
  className,
}: ArticoleMembruTabsProps) {
  const pathname = usePathname();
  const onSterse = pathname === STERSE_PATH || pathname.startsWith(`${STERSE_PATH}/`);

  const tabs = [
    { href: ARTICOLE_MEMBRU_ADMIN_PATH, label: "Articole", active: !onSterse },
    ...(showSterseTab
      ? [
          {
            href: STERSE_PATH,
            label: "Istoric șterse",
            active: onSterse,
            badge: stersCount > 0 ? stersCount : undefined,
          },
        ]
      : []),
  ] as const;

  return (
    <nav aria-label="Articole" className={cn("flex flex-wrap gap-2", className)}>
      {tabs.map((tab) => (
        <Link
          key={tab.href}
          href={tab.href}
          className={cn(
            "admin-section-tab inline-flex items-center gap-2 px-4 py-1.5 text-sm transition-colors",
            tab.active
              ? "admin-nav-pill bg-foreground/10 font-medium text-foreground ring-1 ring-border/60"
              : "text-muted-foreground hover:bg-muted/60 hover:text-foreground",
          )}
          aria-current={tab.active ? "page" : undefined}
        >
          {tab.label}
          {"badge" in tab && tab.badge ? (
            <span className="rounded-full bg-muted px-1.5 py-0.5 text-[10px] font-semibold tabular-nums">
              {tab.badge}
            </span>
          ) : null}
        </Link>
      ))}
    </nav>
  );
}