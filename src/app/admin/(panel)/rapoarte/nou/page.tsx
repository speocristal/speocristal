import type { Metadata } from "next";
import { AdminFormPanel } from "@/app/admin/_components/AdminFormPanel";
import { AdminPageIntro } from "@/app/admin/_components/AdminPageIntro";
import { AdminShell } from "@/app/admin/_components/AdminShell";
import { requireAdmin } from "@/lib/admin/auth";
import { getMembriForRapoartePicker } from "@/lib/member/data";
import { defaultIntocmitForEmail, membriToPickerOptions } from "@/lib/member/picker";
import { getPesteriClubEntries } from "@/lib/pesteri-club-data";
import { getNextRaportTuraNr } from "@/lib/rapoarte-tura-data";
import { createRaportTuraEntry } from "../actions";
import { RaportTuraForm } from "../RaportTuraForm";

export const metadata: Metadata = { title: "Adaugă raport de tură" };

export default async function NewRaportTuraPage() {
  const session = await requireAdmin();
  const [defaultNr, pesteriClub, membri] = await Promise.all([
    getNextRaportTuraNr(),
    getPesteriClubEntries(),
    getMembriForRapoartePicker(),
  ]);
  const membriOptions = membriToPickerOptions(membri);
  const defaultIntocmit = defaultIntocmitForEmail(session.email, membri);
  const pesteriClubOptions = pesteriClub.map((p) => ({
    id: p.id,
    nume: p.nume,
    slug: p.slug,
  }));

  return (
    <AdminShell>
      <AdminPageIntro
        title="Raport nou"
        description="Completează formularul de raport de tură al clubului."
      />
      <AdminFormPanel>
        <RaportTuraForm
          action={createRaportTuraEntry}
          defaultNr={defaultNr}
          defaultIntocmit={defaultIntocmit}
          pesteriClubOptions={pesteriClubOptions}
          membriOptions={membriOptions}
          submitLabel="Adaugă"
        />
      </AdminFormPanel>
    </AdminShell>
  );
}
