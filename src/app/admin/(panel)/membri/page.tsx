import type { Metadata } from "next";
import { AdminPageIntro } from "@/app/admin/_components/AdminPageIntro";
import { AdminShell } from "@/app/admin/_components/AdminShell";
import { requireAdmin } from "@/lib/admin/auth";
import { getAdminPanelRolesByEmail } from "@/lib/admin/admin-roles-data";
import { getMembriForAdmin } from "@/lib/member/data";
import { countMembriTureByYear } from "@/lib/rapoarte-tura-membru-ture-count";
import { listMembriInactiviDinRapoarte } from "@/lib/membri-inactivi-rapoarte";
import { getRapoarteTuraEntries } from "@/lib/rapoarte-tura-data";
import { MembriClubTabs } from "./MembriClubTabs";
import { MembriListPanel } from "./MembriListPanel";
import { isMembruInClubList, isPendingInvite } from "./membri-utils";

export const metadata: Metadata = { title: "Membri club" };

export default async function AdminMembriPage() {
  const session = await requireAdmin();
  const currentYear = new Date().getFullYear();
  const [rows, panelRolesByEmail, rapoarteTura] = await Promise.all([
    getMembriForAdmin(),
    getAdminPanelRolesByEmail(),
    getRapoarteTuraEntries(),
  ]);
  const pendingInviteCount = rows.filter((r) => isPendingInvite(r.status)).length;
  const listRows = rows.filter((r) => isMembruInClubList(r.status));
  const tureCurrentYearByMemberId = Object.fromEntries(
    countMembriTureByYear(listRows, rapoarteTura, currentYear),
  );
  const inactiviCount = listMembriInactiviDinRapoarte(rows, rapoarteTura).length;

  return (
    <AdminShell
      toolbarStart={
        <MembriClubTabs
          showInviteTab={session.isAdministrator}
          pendingInviteCount={pendingInviteCount}
          inactiviCount={inactiviCount}
        />
      }
    >
      <AdminPageIntro
        title="Membri club"
        description="Lista membrilor clubului — nume, contact și status cont."
      />
      <MembriListPanel
        rows={listRows}
        canManage={session.canManageMembri}
        canAssignAdministrator={session.isAdministrator}
        sessionEmail={session.email}
        panelRolesByEmail={panelRolesByEmail}
        tureYear={currentYear}
        tureCurrentYearByMemberId={tureCurrentYearByMemberId}
      />
    </AdminShell>
  );
}
