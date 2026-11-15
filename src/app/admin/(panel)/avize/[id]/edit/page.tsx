import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { AdminToolbarBack } from "@/app/admin/_components/AdminToolbarBack";
import { AdminBentoTile } from "@/app/admin/_components/AdminBentoTile";
import { AdminPageIntro } from "@/app/admin/_components/AdminPageIntro";
import { AdminShell } from "@/app/admin/_components/AdminShell";
import { requireAdministrator } from "@/lib/admin/auth";
import { AVIZE_ADMIN_PATH } from "@/lib/avize";
import { getAvizCavitateById } from "@/lib/avize-data";
import { updateAvizCavitate } from "../../actions";
import { AvizeForm } from "../../AvizeForm";

type PageProps = {
  params: Promise<{ id: string }>;
};

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { id } = await params;
  const parsed = Number(id);
  const entry = Number.isInteger(parsed) ? await getAvizCavitateById(parsed) : null;
  return {
    title: entry ? `Editează — ${entry.denumire_cavitate}` : "Editare aviz",
  };
}

export default async function AdminAvizEditPage({ params }: PageProps) {
  await requireAdministrator();
  const { id } = await params;
  const parsed = Number(id);
  if (!Number.isInteger(parsed) || parsed <= 0) {
    notFound();
  }

  const entry = await getAvizCavitateById(parsed);
  if (!entry) {
    notFound();
  }

  const boundUpdate = updateAvizCavitate.bind(null, parsed);
  const detailHref = `${AVIZE_ADMIN_PATH}/${parsed}`;

  return (
    <AdminShell toolbarStart={<AdminToolbarBack href={detailHref} />}>
      <AdminPageIntro
        title="Editează aviz"
        description={entry.denumire_cavitate}
      />
      <AdminBentoTile className="p-6 sm:p-8">
        <AvizeForm action={boundUpdate} an={entry.an} entry={entry} submitLabel="Salvează" />
      </AdminBentoTile>
    </AdminShell>
  );
}