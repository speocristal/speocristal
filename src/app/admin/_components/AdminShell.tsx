import type { ReactNode } from "react";
import { ExternalLinkIcon } from "lucide-react";
import { Button } from "@/components/admin-ui/button";
import type { PaginaHeroSectionSlug } from "@/lib/pagini-hero";
import { AdminNavPills } from "./AdminNavPills";
import { AdminSectionTabs } from "./AdminSectionTabs";

type AdminShellProps = {
  children: ReactNode;
  toolbar?: ReactNode;
  /** Afișează sub-tab-urile Conținut / Header pagină în secțiunea respectivă. */
  section?: PaginaHeroSectionSlug;
};

export function AdminShell({ children, toolbar, section }: AdminShellProps) {
  return (
    <div className="admin-dashboard space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <AdminNavPills />
        <div className="flex flex-wrap items-center gap-2">
          {toolbar}
          <Button
            size="sm"
            variant="outline"
            nativeButton={false}
            render={<a href="/" target="_blank" rel="noreferrer" />}
          >
            <ExternalLinkIcon />
            Vezi site-ul
          </Button>
        </div>
      </div>
      {section ? <AdminSectionTabs section={section} /> : null}
      {children}
    </div>
  );
}
