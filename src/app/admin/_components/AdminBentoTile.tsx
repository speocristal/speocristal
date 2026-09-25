import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

type AdminBentoTileProps = {
  children: ReactNode;
  className?: string;
};

export function AdminBentoTile({ children, className }: AdminBentoTileProps) {
  return (
    <div className={cn("admin-bento-tile flex flex-col", className)}>{children}</div>
  );
}
