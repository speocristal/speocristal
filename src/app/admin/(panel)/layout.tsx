import type { Metadata } from "next";
import { cookies } from "next/headers";
import { Separator } from "@/components/admin-ui/separator";
import {
  SidebarInset,
  SidebarProvider,
  SidebarTrigger,
} from "@/components/admin-ui/sidebar";
import { requireAdmin } from "@/lib/admin/auth";
import { getIstorieEntries } from "@/lib/istorie-data";
import { getNoutatiEntries } from "@/lib/noutati-data";
import { getPesteriEntries } from "@/lib/pesteri-data";
import { AdminBreadcrumb } from "../_components/AdminBreadcrumb";
import { AdminCountsProvider } from "../_components/AdminCountsContext";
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
  const [session, cookieStore, noutati, pesteri, istorie] = await Promise.all([
    requireAdmin(),
    cookies(),
    getNoutatiEntries(),
    getPesteriEntries(),
    getIstorieEntries(),
  ]);
  const sidebarOpen = cookieStore.get("sidebar_state")?.value !== "false";
  const counts = {
    noutati: noutati.length,
    pesteri: pesteri.length,
    istorie: istorie.length,
  };

  return (
    <AdminThemeProvider>
      <AdminCountsProvider counts={counts}>
        <div className="bg-background font-sans text-foreground">
          <SidebarProvider defaultOpen={sidebarOpen} className="h-svh min-h-0 overflow-hidden">
            <AdminSidebar email={session.email} counts={counts} />
            <SidebarInset className="min-h-0 flex-1 overflow-y-auto bg-muted/35">
              <header className="sticky top-0 z-10 flex h-14 shrink-0 items-center gap-2 border-b border-border/60 bg-background/80 px-4 backdrop-blur-md supports-backdrop-filter:bg-background/70">
                <SidebarTrigger className="-ml-1" />
                <Separator orientation="vertical" className="mr-2 h-4!" />
                <AdminBreadcrumb />
                <div className="ml-auto flex items-center gap-1">
                  <ThemeToggle />
                </div>
              </header>
              <div className="flex flex-col p-4 sm:p-6 lg:p-8">
                <div className="mx-auto flex w-full max-w-7xl flex-col gap-6">
                  {children}
                </div>
              </div>
            </SidebarInset>
          </SidebarProvider>
        </div>
      </AdminCountsProvider>
    </AdminThemeProvider>
  );
}
