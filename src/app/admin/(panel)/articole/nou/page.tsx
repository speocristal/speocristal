import type { Metadata } from "next";
import { AdminFormPanel } from "@/app/admin/_components/AdminFormPanel";
import { AdminPageIntro } from "@/app/admin/_components/AdminPageIntro";
import { AdminShell } from "@/app/admin/_components/AdminShell";
import { requireAdmin } from "@/lib/admin/auth";
import { getMembriForRapoartePicker } from "@/lib/member/data";
import { defaultIntocmitForEmail, membriToPickerOptions } from "@/lib/member/picker";
import { getPesteriClubEntries } from "@/lib/pesteri-club-data";
import { createArticolMembru } from "../actions";
import { ArticolMembruForm } from "../ArticolMembruForm";

export const metadata: Metadata = { title: "Articol nou" };

export default async function NewArticolPage() {
  const session = await requireAdmin();
  const [pesteriClub, membri] = await Promise.all([
    getPesteriClubEntries(),
    getMembriForRapoartePicker(),
  ]);

  return (
    <AdminShell>
      <AdminPageIntro
        title="Articol nou"
        description="Întocmit, dată, text, imagini, referințe la peșteri și video."
      />
      <AdminFormPanel>
        <ArticolMembruForm
          action={createArticolMembru}
          defaultIntocmit={defaultIntocmitForEmail(session.email, membri)}
          membriOptions={membriToPickerOptions(membri)}
          pesteriClubOptions={pesteriClub.map((p) => ({ id: p.id, nume: p.nume, slug: p.slug }))}
          submitLabel="Publică"
        />
      </AdminFormPanel>
    </AdminShell>
  );
}