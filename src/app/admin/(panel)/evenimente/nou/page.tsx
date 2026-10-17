import type { Metadata } from "next";
import { AdminFormPanel } from "@/app/admin/_components/AdminFormPanel";
import { AdminPageIntro } from "@/app/admin/_components/AdminPageIntro";
import { AdminShell } from "@/app/admin/_components/AdminShell";
import { requireModeratorPanel } from "@/lib/admin/auth";
import { createEvenimentEntry } from "../actions";
import { EvenimentForm } from "../EvenimentForm";

export const metadata: Metadata = { title: "Adaugă eveniment" };

export default async function NewEvenimentPage() {
  await requireModeratorPanel();

  return (
    <AdminShell section="evenimente">
      <AdminPageIntro
        title="Eveniment nou"
        description="Evenimentul apare pe site dacă este marcat ca publicat."
      />
      <AdminFormPanel>
        <EvenimentForm action={createEvenimentEntry} submitLabel="Adaugă" />
      </AdminFormPanel>
    </AdminShell>
  );
}
