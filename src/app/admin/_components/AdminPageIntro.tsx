import type { ReactNode } from "react";
import { AdminBentoTile } from "./AdminBentoTile";

type AdminPageIntroProps = {
  title: string;
  description?: ReactNode;
  actions?: ReactNode;
};

export function AdminPageIntro({ title, description, actions }: AdminPageIntroProps) {
  return (
    <AdminBentoTile className="gap-4">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="min-w-0">
          <h1 className="text-2xl font-semibold tracking-tight">{title}</h1>
          {description ? (
            <div className="mt-1 text-sm leading-6 text-muted-foreground">{description}</div>
          ) : null}
        </div>
        {actions ? <div className="flex flex-wrap items-center gap-2">{actions}</div> : null}
      </div>
    </AdminBentoTile>
  );
}
