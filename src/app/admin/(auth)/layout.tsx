import type { Metadata } from "next";
import { AdminThemeProvider } from "../_components/AdminThemeProvider";
import { ThemeToggle } from "../_components/ThemeToggle";

export const metadata: Metadata = {
  robots: { index: false, follow: false },
};

export default function AdminAuthLayout({ children }: LayoutProps<"/admin">) {
  return (
    <AdminThemeProvider>
      <div className="relative min-h-svh bg-background font-sans text-foreground">
        <div className="absolute top-4 right-4">
          <ThemeToggle />
        </div>
        {children}
      </div>
    </AdminThemeProvider>
  );
}
