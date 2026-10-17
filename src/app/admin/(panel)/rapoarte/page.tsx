import type { Metadata } from "next";
import Link from "next/link";
import { PlusIcon } from "lucide-react";
import { AdminPageIntro } from "@/app/admin/_components/AdminPageIntro";
import { AdminShell } from "@/app/admin/_components/AdminShell";
import { Button } from "@/components/admin-ui/button";
import { requireAdmin } from "@/lib/admin/auth";
import { RAPOARTE_TURA_ADMIN_PATH } from "@/lib/rapoarte-tura";
import { getPesteriClubMapForRapoarte } from "@/lib/rapoarte-tura-pesteri-club-data";
import { PESTERI_CLUB_ADMIN_PATH } from "@/lib/pesteri-club";
import { getMembriForRapoartePicker } from "@/lib/member/data";
import { pesteriByRaportToRecord } from "@/lib/rapoarte-tura-list-filters";
import { getRapoarteTuraEntries, getRapoarteTuraSterse } from "@/lib/rapoarte-tura-data";
import { RapoarteTuraListWithFilters } from "./RapoarteTuraListWithFilters";
import { RapoarteTuraTabs } from "./RapoarteTuraTabs";

export const metadata: Metadata = { title: "Rapoarte de tură" };

export default async function AdminRapoartePage() {
  const session = await requireAdmin();
  const canDelete = session.canDeleteClubEntries;
  const entries = await getRapoarteTuraEntries();
  const [sters, pesteriByRaport, membriForParticipant] = await Promise.all([
    getRapoarteTuraSterse(),
    getPesteriClubMapForRapoarte(entries.map((e) => e.id)),
    getMembriForRapoartePicker(),
  ]);

  return (
    <AdminShell
      toolbar={
        <div className="flex w-full flex-wrap items-center justify-between gap-x-4 gap-y-2">
          <RapoarteTuraTabs
            showSterseTab={session.isAdministrator}
            stersCount={sters.length}
          />
          <Button nativeButton={false} render={<Link href={`${RAPOARTE_TURA_ADMIN_PATH}/nou`} />}>
            <PlusIcon />
            Adaugă raport
          </Button>
        </div>
      }
    >
      <AdminPageIntro
        title="Rapoarte de tură"
        description={
          <>
            {entries.length}{" "}
            {entries.length === 1 ? "raport" : "rapoarte"} · acces doar în admin
          </>
        }
      />

      <RapoarteTuraListWithFilters
        entries={entries}
        pesteriByRaportRecord={pesteriByRaportToRecord(pesteriByRaport)}
        membriForParticipant={membriForParticipant}
        basePath={RAPOARTE_TURA_ADMIN_PATH}
        canEdit
        canDelete={canDelete}
        pesteriLinkBasePath={PESTERI_CLUB_ADMIN_PATH}
      />
    </AdminShell>
  );
}
