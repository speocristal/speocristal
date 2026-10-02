"use client";

import { AdminThemeProvider as AdminThemeContextProvider } from "@/lib/admin/theme";
import { TooltipProvider } from "@/components/admin-ui/tooltip";
import { AdminFlashToast } from "./AdminFlashToast";
import { AdminToastProvider } from "./AdminToast";

/** Tema (light/dark/system) doar pentru zona de administrare. */
export function AdminThemeProvider({ children }: { children: React.ReactNode }) {
  return (
    <AdminThemeContextProvider>
      <AdminToastProvider>
        <AdminFlashToast />
        <TooltipProvider>{children}</TooltipProvider>
      </AdminToastProvider>
    </AdminThemeContextProvider>
  );
}
