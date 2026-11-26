import type { Metadata } from "next";
import { AdminPageIntro } from "@/app/admin/_components/AdminPageIntro";
import { AdminShell } from "@/app/admin/_components/AdminShell";
import { requireAdministrator } from "@/lib/admin/auth";
import { listMembriInactiviDinRapoarte } from "@/lib/membri-inactivi-rapoarte";
import { getMembriForAdmin } from "@/lib/member/data";
import { getRapoarteTuraEntries } from "@/lib/rapoarte-tura-data";
import { MembriClubTabs } from "../MembriClubTabs";
import { MembriInvitePanel } from "../MembriInvitePanel";
import { isMembruInClubList, isPendingInvite } from "../membri-utils";

export const metadata: Metadata = { title: "Invită membri" };

export default async function AdminMembriInvitaPage() {
  await requireAdministrator();
  const [rows, rapoarte] = await Promise.all([
    getMembriForAdmin(),
    getRapoarteTuraEntries(),
  ]);
  const pendingInviteCount = rows.filter((r) => isPendingInvite(r.status)).length;
  const membriCount = rows.filter((r) => isMembruInClubList(r.status)).length;
  const inactiviCount = listMembriInactiviDinRapoarte(rows, rapoarte).length;

  return (
    <AdminShell
      toolbarStart={
        <MembriClubTabs
          showInviteTab
          membriCount={membriCount}
          pendingInviteCount={pendingInviteCount}
          inactiviCount={inactiviCount}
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
