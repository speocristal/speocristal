import type { Metadata } from "next";
import { FileCheckIcon } from "lucide-react";
import { AdminBentoTile } from "@/app/admin/_components/AdminBentoTile";
import { AdminPageIntro } from "@/app/admin/_components/AdminPageIntro";
import { AdminShell } from "@/app/admin/_components/AdminShell";
import { requireAdministrator } from "@/lib/admin/auth";

export const metadata: Metadata = { title: "Avize" };

export default async function AdminAvizePage() {
  await requireAdministrator();

  return (
    <AdminShell>
      <AdminPageIntro
        title="Avize"
        description="Gestionarea avizelor clubului. Secțiune în lucru — vizibilă doar administratorilor."
      />

      <AdminBentoTile className="flex flex-col items-center gap-4 p-8 text-center sm:p-12">
        <span className="flex size-14 items-center justify-center rounded-2xl bg-primary/10 text-primary">
          <FileCheckIcon className="size-7" aria-hidden />
        </span>
        <div>
          <p className="text-base font-medium text-foreground">În curând</p>
          <p className="mt-2 max-w-md text-sm text-muted-foreground">
            Aici vei putea urmări și arhiva avizele (expedieri, termene, documente). Momentan nu
            există încă listă sau formulare — doar accesul la secțiune.
          </p>
        </div>
      </AdminBentoTile>
    </AdminShell>
  );
}