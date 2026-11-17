import type { Metadata } from "next";
import { cookies } from "next/headers";
import { SidebarInset, SidebarProvider } from "@/components/admin-ui/sidebar";
import { requireAdmin } from "@/lib/admin/auth";
import { getEvenimenteEntriesAdmin } from "@/lib/evenimente-data";
import { getIstorieEntries } from "@/lib/istorie-data";
import { getNoutatiEntriesAdmin } from "@/lib/noutati-data";
import { getPesteriClubEntries } from "@/lib/pesteri-club-data";
import { getPesteriEntries } from "@/lib/pesteri-data";
import { sidebarProfileFromMember } from "@/lib/account/sidebar-profile";
import { getCurrentMemberProfile } from "@/lib/member/auth";
import { getMembriForAdmin } from "@/lib/member/data";
import { getArticoleMembruEntries } from "@/lib/articol-membru-data";
import { getDiscutiiTeme } from "@/lib/discutii-data";
import { getRapoarteTuraEntries } from "@/lib/rapoarte-tura-data";
import { AdminSidebar } from "../_components/AdminSidebar";
import { AdminThemeProvider } from "../_components/AdminThemeProvider";
import { AdminTopbar } from "../_components/AdminTopbar";
import "../admin-panel.css";

export const metadata: Metadata = {
  title: { default: "Administrare", template: "%s · Administrare" },
  robots: { index: false, follow: false },
};

export default async function AdminPanelLayout({
  children,
}: LayoutProps<"/admin">) {
  // Fiecare pagină/acțiune își face propria verificare; aici doar pentru sidebar.
  const session = await requireAdmin();
  const cookieStore = await cookies();
  const [rapoarteTura, articoleMembru, discutii, pesteriClub, membriRows, noutati, evenimente, istorie, pesteri, memberProfile] =
    await Promise.all([
      getRapoarteTuraEntries(),
      getArticoleMembruEntries(),
      getDiscutiiTeme(),
      getPesteriClubEntries(),
      getMembriForAdmin(),
      getNoutatiEntriesAdmin(),
      getEvenimenteEntriesAdmin(),
      getIstorieEntries(),
      getPesteriEntries(),
      getCurrentMemberProfile(),
    ]);

  const pendingMembriCount = membriRows.filter(
    (m) => m.status === "invited" || m.status === "rejected",
  ).length;

  const sidebarOpen = cookieStore.get("sidebar_state")?.value !== "false";
  const counts = {
    noutati: noutati.length,
    pesteri: pesteri.length,
    pesteriClub: pesteriClub.length,
    evenimente: evenimente.length,
    istorie: istorie.length,
    rapoarteTura: rapoarteTura.length,
    articoleMembru: articoleMembru.length,
    discutii: discutii.length,
  };

  return (
    <AdminThemeProvider>
        <div className="admin-app font-sans text-foreground">
          <div className="admin-app-backdrop" aria-hidden />
          <SidebarProvider
            defaultOpen={sidebarOpen}
            className="relative z-[1] h-svh min-h-0 overflow-hidden bg-transparent!"
          >
            <AdminSidebar
              email={session.email}
              profile={sidebarProfileFromMember(session.email, memberProfile)}
              counts={counts}
              showSiteContent={session.canManageSiteContent}
              showMembri
              showAvize={session.isAdministrator}
              pendingMembriCount={pendingMembriCount}
              panelRole={session.role}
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
