"use client";

import { useEffect } from "react";
import { ThemeProvider } from "next-themes";
import { TooltipProvider } from "@/components/admin-ui/tooltip";
import { AdminFlashToast } from "./AdminFlashToast";
import { AdminToastProvider } from "./AdminToast";

/**
 * Tema (light/dark/system) doar pentru zona de administrare.
 * next-themes pune clasa `dark` pe <html>; la părăsirea admin-ului o curățăm,
 * ca site-ul public să nu moștenească nimic.
 */
export function AdminThemeProvider({ children }: { children: React.ReactNode }) {
  useEffect(() => {
    return () => {
      const html = document.documentElement;
      html.classList.remove("dark", "light");
      html.style.removeProperty("color-scheme");
    };
  }, []);

  return (
    <ThemeProvider
      attribute="class"
      defaultTheme="system"
      enableSystem
      disableTransitionOnChange
      storageKey="admin-theme"
    >
      <AdminToastProvider>
        <AdminFlashToast />
        <TooltipProvider>{children}</TooltipProvider>
      </AdminToastProvider>
    </ThemeProvider>
  );
}
