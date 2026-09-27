import type { ReactNode } from "react";
import { AdminBentoTile } from "./AdminBentoTile";

export function AdminFormPanel({ children }: { children: ReactNode }) {
  return <AdminBentoTile className="admin-form-panel gap-6">{children}</AdminBentoTile>;
}
