import type { Metadata } from "next";
import { AdminPageIntro } from "@/app/admin/_components/AdminPageIntro";
import { AdminShell } from "@/app/admin/_components/AdminShell";
import { RapoarteTuraListPanel } from "@/app/admin/(panel)/rapoarte/RapoarteTuraListPanel";
import { MEMBER_RAPOARTE_PATH, requireApprovedMember } from "@/lib/member/auth";
import { getPesteriClubMapForRapoarte } from "@/lib/rapoarte-tura-pesteri-club-data";
import { getRapoarteTuraEntries } from "@/lib/rapoarte-tura-data";

export const metadata: Metadata = { title: "Rapoarte de tură" };

export default async function MemberRapoartePage() {
  await requireApprovedMember();
  const entries = await getRapoarteTuraEntries();
  const pesteriByRaport = await getPesteriClubMapForRapoarte(entries.map((e) => e.id));

  return (
    <AdminShell>
      <AdminPageIntro
        title="Rapoarte de tură"
        description={`${entries.length} ${entries.length === 1 ? "raport" : "rapoarte"} — doar consultare.`}
      />
      <RapoarteTuraListPanel
        entries={entries}
        pesteriByRaport={pesteriByRaport}
        basePath={MEMBER_RAPOARTE_PATH}
        canEdit={false}
      />
    </AdminShell>
  );
}
