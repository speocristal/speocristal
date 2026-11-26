"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import {
  MEMBRI_ADMIN_PATH,
  MEMBRI_INACTIVI_ADMIN_PATH,
  MEMBRI_INVITA_ADMIN_PATH,
} from "@/lib/member/admin-paths";

type MembriClubTabsProps = {
  showInviteTab?: boolean;
  membriCount?: number;
  pendingInviteCount?: number;
  inactiviCount?: number;
  className?: string;
};

export function MembriClubTabs({
  showInviteTab = true,
  membriCount,
  pendingInviteCount = 0,
  inactiviCount,
  className,
}: MembriClubTabsProps) {
  const pathname = usePathname();
  const onInvita =
    pathname === MEMBRI_INVITA_ADMIN_PATH ||
    pathname.startsWith(`${MEMBRI_INVITA_ADMIN_PATH}/`);
  const onInactivi =
    pathname === MEMBRI_INACTIVI_ADMIN_PATH ||
    pathname.startsWith(`${MEMBRI_INACTIVI_ADMIN_PATH}/`);

  const tabs = [
    {
      href: MEMBRI_ADMIN_PATH,
      label: "Membri",
      active: !onInvita && !onInactivi,
      badge: membriCount != null && membriCount > 0 ? membriCount : undefined,
    },
    {
      href: MEMBRI_INACTIVI_ADMIN_PATH,
      label: "Inactivi în rapoarte",
      active: onInactivi,
      badge: inactiviCount != null && inactiviCount > 0 ? inactiviCount : undefined,
    },
    ...(showInviteTab
      ? [
          {
            href: MEMBRI_INVITA_ADMIN_PATH,
            label: "Invită membri",
            active: onInvita,
            badge:
              pendingInviteCount > 0 ? pendingInviteCount : undefined,
          },
        ]
      : []),
  ] as const;

  return (
    <nav aria-label="Membri club" className={cn("flex flex-wrap gap-2", className)}>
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
