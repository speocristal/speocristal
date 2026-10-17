import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import { AdminBentoTile } from "./AdminBentoTile";

type AdminPageIntroProps = {
  title: string;
  description?: ReactNode;
  actions?: ReactNode;
  icon?: ReactNode;
  className?: string;
};

export function AdminPageIntro({
  title,
  description,
  actions,
  icon,
  className,
}: AdminPageIntroProps) {
  return (
    <AdminBentoTile className={cn("admin-page-intro gap-3 p-4 sm:gap-4 sm:p-5", className)}>
      <div className="flex flex-col-reverse gap-3 sm:gap-4 md:flex-row md:items-start md:justify-between">
        <div className="min-w-0">
          <h1 className="flex items-center gap-3 text-xl font-semibold tracking-tight sm:text-2xl">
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
        {actions ? (
          <div className="flex flex-wrap items-center gap-2 md:shrink-0 md:justify-end">
            {actions}
          </div>
        ) : null}
      </div>
    </AdminBentoTile>
  );
}
