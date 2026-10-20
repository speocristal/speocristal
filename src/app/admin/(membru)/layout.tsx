import type { Metadata } from "next";
import { cookies } from "next/headers";
import { SidebarInset, SidebarProvider } from "@/components/admin-ui/sidebar";
import { sidebarProfileFromMember } from "@/lib/account/sidebar-profile";
import { requireApprovedMember } from "@/lib/member/auth";
import { ClubMemberSidebar } from "../_components/ClubMemberSidebar";
import { AdminThemeProvider } from "../_components/AdminThemeProvider";
import { AdminTopbar } from "../_components/AdminTopbar";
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
            <div className="admin-topbar-shell shrink-0 px-4 pt-4 pb-2 sm:px-6 sm:pt-6 lg:px-8 lg:pt-8">
              <div className="mx-auto w-full max-w-7xl">
                <AdminTopbar />
              </div>
            </div>
            <div className="admin-main-panel-scroll flex min-h-0 flex-1 flex-col overflow-y-auto overscroll-y-contain">
              <div className="flex flex-col px-4 pb-6 pt-2 sm:px-6 sm:pb-8 lg:px-8 lg:pb-8">
                <div className="mx-auto flex w-full max-w-7xl flex-col gap-6">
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
