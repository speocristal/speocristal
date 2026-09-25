import type { Metadata } from "next";
import { cookies } from "next/headers";
import { Separator } from "@/components/admin-ui/separator";
import {
  SidebarInset,
  SidebarProvider,
  SidebarTrigger,
} from "@/components/admin-ui/sidebar";
import { requireAdmin } from "@/lib/admin/auth";
import { AdminBreadcrumb } from "../_components/AdminBreadcrumb";
import { AdminSidebar } from "../_components/AdminSidebar";
import { AdminThemeProvider } from "../_components/AdminThemeProvider";
import { ThemeToggle } from "../_components/ThemeToggle";

export const metadata: Metadata = {
  title: { default: "Administrare", template: "%s · Administrare" },
  robots: { index: false, follow: false },
};

export default async function AdminPanelLayout({
  children,
}: LayoutProps<"/admin">) {
  // Fiecare pagină/acțiune își face propria verificare; aici doar pentru sidebar.
  const [session, cookieStore] = await Promise.all([requireAdmin(), cookies()]);
  const sidebarOpen = cookieStore.get("sidebar_state")?.value !== "false";

  return (
    <AdminThemeProvider>
      <div className="bg-background font-sans text-foreground">
        <SidebarProvider defaultOpen={sidebarOpen}>
          <AdminSidebar email={session.email} />
          <SidebarInset className="bg-muted/35">
            <header className="flex h-14 shrink-0 items-center gap-2 border-b border-border/60 bg-background/80 px-4 backdrop-blur-md supports-backdrop-filter:bg-background/70">
              <SidebarTrigger className="-ml-1" />
              <Separator orientation="vertical" className="mr-2 h-4!" />
              <AdminBreadcrumb />
              <div className="ml-auto flex items-center gap-1">
                <ThemeToggle />
              </div>
            </header>
            <div className="flex flex-1 flex-col p-4 sm:p-6 lg:p-8">
              <div className="mx-auto flex w-full max-w-7xl flex-1 flex-col gap-6">
                {children}
              </div>
            </div>
          </SidebarInset>
        </SidebarProvider>
      </div>
    </AdminThemeProvider>
  );
}
