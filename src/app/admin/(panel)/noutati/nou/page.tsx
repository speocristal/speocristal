import type { Metadata } from "next";
import { AdminFormPanel } from "@/app/admin/_components/AdminFormPanel";
import { AdminPageIntro } from "@/app/admin/_components/AdminPageIntro";
import { AdminShell } from "@/app/admin/_components/AdminShell";
import { requireAdmin } from "@/lib/admin/auth";
import { createNoutateEntry } from "../actions";
import { NoutateForm } from "../NoutateForm";

export const metadata: Metadata = { title: "Adaugă noutate" };

export default async function NewNoutatePage() {
  await requireAdmin();

  return (
    <AdminShell>
      <AdminPageIntro
        title="Noutate nouă"
        description="Noutatea apare pe site imediat după salvare."
      />
      <AdminFormPanel>
        <NoutateForm action={createNoutateEntry} submitLabel="Adaugă" />
      </AdminFormPanel>
    </AdminShell>
  );
}
