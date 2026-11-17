import type { Metadata } from "next";
import { AdminPageIntro } from "@/app/admin/_components/AdminPageIntro";
import { AdminShell } from "@/app/admin/_components/AdminShell";
import { AdminToolbarBack } from "@/app/admin/_components/AdminToolbarBack";
import { DiscutieTemaForm } from "@/app/admin/(membru)/membru/discutii/DiscutieTemaForm";
import { requireAdmin } from "@/lib/admin/auth";
import { DISCUTII_ADMIN_PATH } from "@/lib/discutii";

export const metadata: Metadata = { title: "Temă nouă" };

export default async function AdminDiscutieNouPage() {
  await requireAdmin();

  return (
    <AdminShell toolbarStart={<AdminToolbarBack href={DISCUTII_ADMIN_PATH} />}>
      <AdminPageIntro
        title="Temă nouă"
        description="Deschide o discuție pentru membrii clubului."
      />
      <DiscutieTemaForm cancelHref={DISCUTII_ADMIN_PATH} />
    </AdminShell>
  );
}