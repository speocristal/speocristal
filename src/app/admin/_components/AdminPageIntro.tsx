import type { ReactNode } from "react";
import { AdminBentoTile } from "./AdminBentoTile";

type AdminPageIntroProps = {
  title: string;
  description?: ReactNode;
  actions?: ReactNode;
  icon?: ReactNode;
};

export function AdminPageIntro({ title, description, actions, icon }: AdminPageIntroProps) {
  return (
    <AdminBentoTile className="admin-page-intro gap-4">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="min-w-0">
          <h1 className="flex items-center gap-3 text-2xl font-semibold tracking-tight">
            {icon ? (
              <span className="flex size-10 shrink-0 items-center justify-center rounded-2xl bg-primary/10 text-primary">
                {icon}
              </span>
            ) : null}
            <span>{title}</span>
          </h1>
          {description ? (
            <div className="mt-1 text-sm leading-6 text-muted-foreground">{description}</div>
          ) : null}
        </div>
        {actions ? <div className="flex flex-wrap items-center gap-2">{actions}</div> : null}
      </div>
    </AdminBentoTile>
  );
}
