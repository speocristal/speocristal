import type { Metadata } from "next";
import { cookies } from "next/headers";
import { Separator } from "@/components/admin-ui/separator";
import {
  SidebarInset,
  SidebarProvider,
  SidebarTrigger,
} from "@/components/admin-ui/sidebar";
import { sidebarProfileFromMember } from "@/lib/account/sidebar-profile";
import { requireApprovedMember } from "@/lib/member/auth";
import { AdminBreadcrumb } from "../_components/AdminBreadcrumb";
import { ClubMemberSidebar } from "../_components/ClubMemberSidebar";
import { AdminThemeProvider } from "../_components/AdminThemeProvider";
import { ThemeToggle } from "../_components/ThemeToggle";
import "../admin-panel.css";

export const metadata: Metadata = {
  title: { default: "Membri club", template: "%s · Membri" },
  robots: { index: false, follow: false },
};

export default async function MemberShellLayout({
  children,
}: LayoutProps<"/admin">) {
  const { session, member } = await requireApprovedMember();
  const cookieStore = await cookies();
  const sidebarOpen = cookieStore.get("sidebar_state")?.value !== "false";

  return (
    <AdminThemeProvider>
      <div className="admin-app font-sans text-foreground">
        <div className="admin-app-backdrop" aria-hidden />
        <SidebarProvider
          defaultOpen={sidebarOpen}
          className="relative z-[1] h-svh min-h-0 overflow-hidden bg-transparent!"
        >
          <ClubMemberSidebar
            email={session.email}
            profile={sidebarProfileFromMember(session.email, member)}
          />
          <SidebarInset className="admin-main-panel flex min-h-0 flex-1 flex-col overflow-hidden shadow-none! md:rounded-[1.75rem]! md:shadow-none!">
            <div className="admin-main-panel-scroll flex min-h-0 flex-1 flex-col overflow-y-auto">
              <div className="flex flex-col p-4 pt-5 sm:p-6 sm:pt-6 lg:p-8">
                <div className="mx-auto flex w-full max-w-7xl flex-col gap-6">
                  <header className="admin-topbar sticky top-3 z-10 flex shrink-0 items-center gap-2">
                    <SidebarTrigger className="-ml-0.5" />
                    <Separator orientation="vertical" className="mr-1 h-4!" />
                    <AdminBreadcrumb />
                    <div className="ml-auto flex items-center gap-1">
                      <ThemeToggle />
                    </div>
                  </header>
                  {children}
                </div>
              </div>
            </div>
          </SidebarInset>
        </SidebarProvider>
      </div>
    </AdminThemeProvider>
  );
}
