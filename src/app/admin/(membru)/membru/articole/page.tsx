import type { Metadata } from "next";
import Link from "next/link";
import { PlusIcon } from "lucide-react";
import { AdminPageIntro } from "@/app/admin/_components/AdminPageIntro";
import { AdminShell } from "@/app/admin/_components/AdminShell";
import { Button } from "@/components/admin-ui/button";
import { ArticoleMembruListWithFilters } from "@/app/admin/(panel)/articole/ArticoleMembruListWithFilters";
import { getPesteriClubMapForArticole } from "@/lib/articol-membru-pesteri-club-data";
import { pesteriByArticolToRecord } from "@/lib/articole-membru-list-filters";
import { requireApprovedMember } from "@/lib/member/auth";
import { MEMBER_ARTICOLE_PATH, MEMBER_PESTERI_CLUB_PATH } from "@/lib/member/paths";
import { getArticoleMembruEntries } from "@/lib/articol-membru-data";

export const metadata: Metadata = { title: "Articole" };

export default async function MemberArticolePage() {
  const { session } = await requireApprovedMember();
  const entries = await getArticoleMembruEntries();
  const pesteriByArticol =
    entries.length > 0
      ? await getPesteriClubMapForArticole(entries.map((e) => e.id))
      : new Map();

  return (
    <AdminShell
      toolbar={
        <Button nativeButton={false} render={<Link href={`${MEMBER_ARTICOLE_PATH}/nou`} />}>
          <PlusIcon />
          Articol nou
        </Button>
      }
    >
      <AdminPageIntro
        title="Articole"
        description={`${entries.length} ${entries.length === 1 ? "articol" : "articole"} ale clubului.`}
      />
      <ArticoleMembruListWithFilters
        entries={entries}
        pesteriByArticolRecord={pesteriByArticolToRecord(pesteriByArticol)}
        basePath={MEMBER_ARTICOLE_PATH}
        pesteriLinkBasePath={MEMBER_PESTERI_CLUB_PATH}
        sessionUserId={session.userId}
        listContext="member"
        canModerate={false}
        emptyHint="Nu există încă articole."
      />
    </AdminShell>
  );
}