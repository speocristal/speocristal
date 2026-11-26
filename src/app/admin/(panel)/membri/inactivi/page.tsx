import type { Metadata } from "next";
import { AdminPageIntro } from "@/app/admin/_components/AdminPageIntro";
import { AdminShell } from "@/app/admin/_components/AdminShell";
import { requireAdmin } from "@/lib/admin/auth";
import { getMembriForAdmin } from "@/lib/member/data";
import { listMembriInactiviDinRapoarte } from "@/lib/membri-inactivi-rapoarte";
import { getRapoarteTuraEntries } from "@/lib/rapoarte-tura-data";
import { MembriClubTabs } from "../MembriClubTabs";
import { isMembruInClubList, isPendingInvite } from "../membri-utils";
import { MembriInactiviPanel } from "./MembriInactiviPanel";

export const metadata: Metadata = { title: "Membri inactivi" };

export default async function AdminMembriInactiviPage() {
  const session = await requireAdmin();
  const [membri, rapoarte] = await Promise.all([
    getMembriForAdmin(),
    getRapoarteTuraEntries(),
  ]);

  const pendingInviteCount = membri.filter((r) => isPendingInvite(r.status)).length;
  const membriCount = membri.filter((r) => isMembruInClubList(r.status)).length;
  const inactivi = listMembriInactiviDinRapoarte(membri, rapoarte);

  return (
    <AdminShell
      toolbarStart={
        <MembriClubTabs
          showInviteTab={session.isAdministrator}
          membriCount={membriCount}
          pendingInviteCount={pendingInviteCount}
          inactiviCount={inactivi.length}
        />
      }
    >
      <AdminPageIntro
        title="Membri inactivi"
        description="Persoane menționate în rapoartele de tură care nu sunt (încă) membri activi în registru — util după migrarea din forum sau pentru nume libere în text."
      />
      <MembriInactiviPanel rows={inactivi} />
    </AdminShell>
  );
}
