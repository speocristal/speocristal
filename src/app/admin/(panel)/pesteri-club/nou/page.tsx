import type { Metadata } from "next";
import { AdminFormPanel } from "@/app/admin/_components/AdminFormPanel";
import { AdminPageIntro } from "@/app/admin/_components/AdminPageIntro";
import { AdminShell } from "@/app/admin/_components/AdminShell";
import { requireAdmin } from "@/lib/admin/auth";
import { createPesteraClubEntry } from "../actions";
import { PesteraClubNumeForm } from "../PesteraClubNumeForm";

export const metadata: Metadata = { title: "Adaugă · Registru peșteri" };

export default async function NewPesteraClubPage() {
  await requireAdmin();

  return (
    <AdminShell>
      <AdminPageIntro
        title="Intrare nouă"
        description="Doar numele — registrul intern nu publică pe site."
      />
      <AdminFormPanel>
        <PesteraClubNumeForm action={createPesteraClubEntry} submitLabel="Adaugă" />
      </AdminFormPanel>
    </AdminShell>
  );
}
