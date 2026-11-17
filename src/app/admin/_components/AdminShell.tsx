import type { ReactNode } from "react";
import type { PaginaHeroSectionSlug } from "@/lib/pagini-hero";
import { cn } from "@/lib/utils";
import { AdminSectionTabs } from "./AdminSectionTabs";

type AdminShellProps = {
  children: ReactNode;
  toolbar?: ReactNode;
  /** Acțiuni în stânga rândului de toolbar (ex. înapoi la listă). */
  toolbarStart?: ReactNode;
  /** Afișează sub-tab-urile Conținut / Header pagină în secțiunea respectivă. */
  section?: PaginaHeroSectionSlug;
  className?: string;
};

export function AdminShell({
  children,
  toolbar,
  toolbarStart,
  section,
  className,
}: AdminShellProps) {
  return (
    <div className={cn("admin-dashboard space-y-3 sm:space-y-4", className)}>
      {section || toolbar || toolbarStart ? (
        <div className="admin-shell-toolbar flex flex-wrap items-center justify-between gap-x-4 gap-y-2 pb-2">
          {section ? (
            <AdminSectionTabs section={section} className="min-w-0 shrink-0" />
          ) : toolbarStart ? (
            <div className="flex min-w-0 flex-wrap items-center gap-2">{toolbarStart}</div>
          ) : (
            <span className="min-w-0 flex-1" aria-hidden />
          )}
          {toolbar ? (
            <div className="ml-auto flex flex-wrap items-center justify-end gap-2">
              {toolbar}
            </div>
          ) : null}
        </div>
      ) : null}
      {children}
    </div>
  );
}
