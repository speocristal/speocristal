import type { ReactNode } from "react";
import { ExternalLinkIcon } from "lucide-react";
import { Button } from "@/components/admin-ui/button";
import { AdminNavPills } from "./AdminNavPills";

type AdminShellProps = {
  children: ReactNode;
  toolbar?: ReactNode;
};

export function AdminShell({ children, toolbar }: AdminShellProps) {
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
      {children}
    </div>
  );
}
