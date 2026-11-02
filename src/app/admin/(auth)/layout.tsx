import type { Metadata } from "next";
import { AdminThemeProvider } from "../_components/AdminThemeProvider";
import { ThemeToggle } from "../_components/ThemeToggle";
import { AuthSplitLayout } from "./_components/AuthSplitLayout";

export const metadata: Metadata = {
  robots: { index: false, follow: false },
};

export default function AdminAuthLayout({ children }: LayoutProps<"/admin">) {
  return (
    <AdminThemeProvider>
      <div className="relative min-h-svh bg-background font-sans text-foreground">
        <div className="absolute top-4 right-4 z-20">
          <ThemeToggle />
        </div>
        <AuthSplitLayout>{children}</AuthSplitLayout>
      </div>
    </AdminThemeProvider>
  );
}
