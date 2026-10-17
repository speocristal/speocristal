import type { Metadata } from "next";
import { AdminPageIntro } from "@/app/admin/_components/AdminPageIntro";
import { AdminShell } from "@/app/admin/_components/AdminShell";
import { requireAdministrator } from "@/lib/admin/auth";
import { getMembriForAdmin } from "@/lib/member/data";
import { MembriClubTabs } from "../MembriClubTabs";
import { MembriInvitePanel } from "../MembriInvitePanel";
import { isPendingInvite } from "../membri-utils";

export const metadata: Metadata = { title: "Invită membri" };

export default async function AdminMembriInvitaPage() {
  await requireAdministrator();
  const rows = await getMembriForAdmin();
  const pendingInviteCount = rows.filter((r) => isPendingInvite(r.status)).length;

  return (
    <AdminShell
      toolbarStart={
        <MembriClubTabs
          showInviteTab
          pendingInviteCount={pendingInviteCount}
        />
      }
    >
      <AdminPageIntro
        title="Invită membri"
        description="Trimite invitații pe email (Supabase Auth). Membrii își completează parola și datele din link."
      />
      <MembriInvitePanel rows={rows} />
    </AdminShell>
  );
}
