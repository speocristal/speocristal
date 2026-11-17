import type { Metadata } from "next";
import { AdminPageIntro } from "@/app/admin/_components/AdminPageIntro";
import { AdminShell } from "@/app/admin/_components/AdminShell";
import { RapoarteTuraListWithFilters } from "@/app/admin/(panel)/rapoarte/RapoarteTuraListWithFilters";
import {
  MEMBER_PESTERI_CLUB_PATH,
  MEMBER_RAPOARTE_PATH,
  requireApprovedMember,
} from "@/lib/member/auth";
import { getMembriForRapoartePicker } from "@/lib/member/data";
import { pesteriByRaportToRecord } from "@/lib/rapoarte-tura-list-filters";
import { getPesteriClubMapForRapoarte } from "@/lib/rapoarte-tura-pesteri-club-data";
import { getRapoarteTuraEntries } from "@/lib/rapoarte-tura-data";

export const metadata: Metadata = { title: "Rapoarte de tură" };

export default async function MemberRapoartePage() {
  await requireApprovedMember();
  const entries = await getRapoarteTuraEntries();
  const [pesteriByRaport, membriForParticipant] = await Promise.all([
    getPesteriClubMapForRapoarte(entries.map((e) => e.id)),
    getMembriForRapoartePicker(),
  ]);

  return (
    <AdminShell>
      <AdminPageIntro
        title="Rapoarte de tură"
        description={`${entries.length} ${entries.length === 1 ? "raport" : "rapoarte"} — doar consultare.`}
      />
      <RapoarteTuraListWithFilters
        entries={entries}
        pesteriByRaportRecord={pesteriByRaportToRecord(pesteriByRaport)}
        membriForParticipant={membriForParticipant}
        basePath={MEMBER_RAPOARTE_PATH}
        pesteriLinkBasePath={MEMBER_PESTERI_CLUB_PATH}
        canEdit={false}
      />
    </AdminShell>
  );
}
