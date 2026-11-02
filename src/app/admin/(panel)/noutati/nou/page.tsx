import type { Metadata } from "next";
import { AdminFormPanel } from "@/app/admin/_components/AdminFormPanel";
import { AdminPageIntro } from "@/app/admin/_components/AdminPageIntro";
import { AdminShell } from "@/app/admin/_components/AdminShell";
import { requireModeratorPanel } from "@/lib/admin/auth";
import { getPesteriEntries } from "@/lib/pesteri-data";
import { createNoutateEntry } from "../actions";
import { NoutateForm } from "../NoutateForm";
import { toPesteraOptions } from "../pestera-options";

export const metadata: Metadata = { title: "Adaugă noutate" };

export default async function NewNoutatePage() {
  await requireModeratorPanel();
  const pesteraOptions = toPesteraOptions(await getPesteriEntries());

  return (
    <AdminShell section="noutati">
      <AdminPageIntro
        title="Noutate nouă"
        description="Poți salva ca draft sau publica direct pe site — bifează „Publicat pe site”."
      />
      <AdminFormPanel>
        <NoutateForm
          action={createNoutateEntry}
          pesteraOptions={pesteraOptions}
          submitLabel="Adaugă"
        />
      </AdminFormPanel>
    </AdminShell>
  );
}
