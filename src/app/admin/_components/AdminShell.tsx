import type { ReactNode } from "react";
import { ExternalLinkIcon, LogOutIcon } from "lucide-react";
import { Button } from "@/components/admin-ui/button";
import type { PaginaHeroSectionSlug } from "@/lib/pagini-hero";
import { logout } from "../actions";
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
      {section || toolbar ? (
        <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 pb-2">
          {section ? (
            <AdminSectionTabs section={section} className="min-w-0 shrink-0" />
          ) : (
            <span className="min-w-0 flex-1" aria-hidden />
          )}
          {toolbar ? (
            <div className="ml-auto flex flex-wrap items-center justify-end gap-2">
              {toolbar}
              <Button
                size="sm"
                variant="outline"
                className="rounded-full border-border/50 bg-background/40 backdrop-blur-sm"
                nativeButton={false}
                render={<a href="/" target="_blank" rel="noreferrer" />}
              >
                <ExternalLinkIcon />
                Vezi site-ul
              </Button>
              <form action={logout}>
                <Button
                  type="submit"
                  size="sm"
                  variant="outline"
                  className="rounded-full border-border/50 bg-background/40 backdrop-blur-sm"
                >
                  <LogOutIcon />
                  Deconectare
                </Button>
              </form>
            </div>
          ) : null}
        </div>
      ) : null}
      {children}
    </div>
  );
}
