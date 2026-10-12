import type { Metadata } from "next";
import { AdminFormPanel } from "@/app/admin/_components/AdminFormPanel";
import { AdminPageIntro } from "@/app/admin/_components/AdminPageIntro";
import { AdminShell } from "@/app/admin/_components/AdminShell";
import { requireAdmin } from "@/lib/admin/auth";
import { getNextRaportTuraNr } from "@/lib/rapoarte-tura-data";
import { createRaportTuraEntry } from "../actions";
import { RaportTuraForm } from "../RaportTuraForm";

export const metadata: Metadata = { title: "Adaugă raport de tură" };

export default async function NewRaportTuraPage() {
  await requireAdmin();
  const defaultNr = await getNextRaportTuraNr();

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
          submitLabel="Adaugă"
        />
      </AdminFormPanel>
    </AdminShell>
  );
}
