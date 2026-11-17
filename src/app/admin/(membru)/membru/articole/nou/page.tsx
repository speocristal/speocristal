import type { Metadata } from "next";
import { AdminFormPanel } from "@/app/admin/_components/AdminFormPanel";
import { AdminPageIntro } from "@/app/admin/_components/AdminPageIntro";
import { AdminShell } from "@/app/admin/_components/AdminShell";
import { ArticolMembruForm } from "@/app/admin/(panel)/articole/ArticolMembruForm";
import { createArticolMembru } from "@/app/admin/(panel)/articole/actions";
import { requireApprovedMember } from "@/lib/member/auth";
import { getMembriForRapoartePicker } from "@/lib/member/data";
import { defaultIntocmitForEmail, membriToPickerOptions } from "@/lib/member/picker";
import { MEMBER_ARTICOLE_PATH } from "@/lib/member/paths";
import { getPesteriClubEntries } from "@/lib/pesteri-club-data";

export const metadata: Metadata = { title: "Articol nou" };

export default async function MemberNewArticolPage() {
  const { session } = await requireApprovedMember();
  const [pesteriClub, membri] = await Promise.all([
    getPesteriClubEntries(),
    getMembriForRapoartePicker(),
  ]);

  return (
    <AdminShell>
      <AdminPageIntro title="Articol nou" description="Completează câmpurile articolului." />
      <AdminFormPanel>
        <ArticolMembruForm
          action={createArticolMembru}
          defaultIntocmit={defaultIntocmitForEmail(session.email, membri)}
          membriOptions={membriToPickerOptions(membri)}
          pesteriClubOptions={pesteriClub.map((p) => ({ id: p.id, nume: p.nume, slug: p.slug }))}
          submitLabel="Publică"
          cancelHref={MEMBER_ARTICOLE_PATH}
        />
      </AdminFormPanel>
    </AdminShell>
  );
}