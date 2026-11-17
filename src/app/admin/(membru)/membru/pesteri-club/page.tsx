import type { Metadata } from "next";
import { MountainIcon } from "lucide-react";
import { AdminPageIntro } from "@/app/admin/_components/AdminPageIntro";
import { AdminShell } from "@/app/admin/_components/AdminShell";
import { PesteriClubListPanel } from "@/app/admin/(panel)/pesteri-club/PesteriClubListPanel";
import { getPesteriClubEntries } from "@/lib/pesteri-club-data";
import { MEMBER_PESTERI_CLUB_PATH, requireApprovedMember } from "@/lib/member/auth";

export const metadata: Metadata = { title: "Registru peșteri" };

export default async function MemberPesteriClubPage() {
  await requireApprovedMember();
  const entries = await getPesteriClubEntries();

  return (
    <AdminShell>
      <div className="space-y-4">
        <AdminPageIntro
          title="Registru peșteri"
          icon={<MountainIcon className="size-5" aria-hidden />}
          description={
            <>
              {entries.length} {entries.length === 1 ? "intrare" : "intrări"} — doar consultare.
            </>
          }
        />
        <PesteriClubListPanel
          entries={entries}
          canDelete={false}
          basePath={MEMBER_PESTERI_CLUB_PATH}
          readOnly
        />
      </div>
    </AdminShell>
  );
}