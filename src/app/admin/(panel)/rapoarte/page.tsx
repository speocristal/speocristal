import type { Metadata } from "next";
import Link from "next/link";
import { ClipboardListIcon } from "lucide-react";
import { AdminBentoTile } from "@/app/admin/_components/AdminBentoTile";
import { AdminPageIntro } from "@/app/admin/_components/AdminPageIntro";
import { AdminShell } from "@/app/admin/_components/AdminShell";
import { Button } from "@/components/admin-ui/button";
import { requireAdmin } from "@/lib/admin/auth";

export const metadata: Metadata = { title: "Rapoarte de tură" };

export default async function AdminRapoartePage() {
  await requireAdmin();

  return (
    <AdminShell>
      <AdminPageIntro
        title="Rapoarte de tură"
        icon={<ClipboardListIcon className="size-5" aria-hidden />}
        description="Centralizează rapoartele de ieșire ale clubului. Formularul, listarea și exportul vor fi adăugate aici."
      />

      <AdminBentoTile className="items-center gap-4 py-16 text-center">
        <p className="max-w-md text-sm text-muted-foreground">
          Lucrăm la structura rapoartelor (dată, peșteră, participanți, concluzii). Deocamdată
          poți reveni la panou pentru o privire de ansamblu.
        </p>
        <Button variant="outline" nativeButton={false} render={<Link href="/admin" />}>
          Înapoi la panou
        </Button>
      </AdminBentoTile>
    </AdminShell>
  );
}
