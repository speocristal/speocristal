import type { Metadata } from "next";
import { AdminFormPanel } from "@/app/admin/_components/AdminFormPanel";
import { AdminPageIntro } from "@/app/admin/_components/AdminPageIntro";
import { AdminShell } from "@/app/admin/_components/AdminShell";
import { requireModeratorPanel } from "@/lib/admin/auth";
import { createIstorieEntry } from "../actions";
import { IstorieForm } from "../IstorieForm";

export const metadata: Metadata = { title: "Adaugă an" };

export default async function NewIstoriePage() {
  await requireModeratorPanel();

  return (
    <AdminShell section="istorie">
      <AdminPageIntro
        title="An nou în cronologie"
        description="Intrarea apare pe site imediat după salvare."
      />
      <AdminFormPanel>
        <IstorieForm action={createIstorieEntry} submitLabel="Adaugă" />
      </AdminFormPanel>
    </AdminShell>
  );
}
