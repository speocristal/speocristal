import type { Metadata } from "next";
import { AdminPageIntro } from "@/app/admin/_components/AdminPageIntro";
import { AdminShell } from "@/app/admin/_components/AdminShell";
import { requireAdministrator } from "@/lib/admin/auth";
import { getAdminPanelRolesByEmail } from "@/lib/admin/admin-roles-data";
import { getMembriForAdmin } from "@/lib/member/data";
import { MembriClubTabs } from "./MembriClubTabs";
import { MembriListPanel } from "./MembriListPanel";
import { isPendingInvite } from "./membri-utils";

export const metadata: Metadata = { title: "Membri club" };

export default async function AdminMembriPage() {
  const session = await requireAdministrator();
  const [rows, panelRolesByEmail] = await Promise.all([
    getMembriForAdmin(),
    getAdminPanelRolesByEmail(),
  ]);
  const pendingInviteCount = rows.filter((r) => isPendingInvite(r.status)).length;

  return (
    <AdminShell
      toolbarStart={
        <MembriClubTabs
          showInviteTab={session.isAdministrator}
          pendingInviteCount={pendingInviteCount}
        />
      }
    >
      <AdminPageIntro
        title="Membri club"
        description="Lista membrilor clubului — nume, contact și status cont."
      />
      <MembriListPanel
        rows={rows}
        canManage={session.isAdministrator}
        panelRolesByEmail={panelRolesByEmail}
      />
    </AdminShell>
  );
}
