import type { Metadata } from "next";
import { AdminFormPanel } from "@/app/admin/_components/AdminFormPanel";
import { AdminPageIntro } from "@/app/admin/_components/AdminPageIntro";
import { AdminShell } from "@/app/admin/_components/AdminShell";
import { requireAdmin } from "@/lib/admin/auth";
import { createPesteraEntry } from "../actions";
import { PesteraForm } from "../PesteraForm";

export const metadata: Metadata = { title: "Adaugă peșteră" };

export default async function NewPesteraPage() {
  await requireAdmin();

  return (
    <AdminShell section="pesteri">
      <AdminPageIntro
        title="Peșteră nouă"
        description="Peștera apare pe site imediat după salvare."
      />
      <AdminFormPanel>
        <PesteraForm action={createPesteraEntry} submitLabel="Adaugă" />
      </AdminFormPanel>
    </AdminShell>
  );
}
