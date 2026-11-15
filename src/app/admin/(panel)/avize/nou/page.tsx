import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { AdminToolbarBack } from "@/app/admin/_components/AdminToolbarBack";
import { AdminBentoTile } from "@/app/admin/_components/AdminBentoTile";
import { AdminPageIntro } from "@/app/admin/_components/AdminPageIntro";
import { AdminShell } from "@/app/admin/_components/AdminShell";
import { requireAdministrator } from "@/lib/admin/auth";
import { avizeListHref, avizeNouHref, parseAvizAnParam, resolveAvizListAn } from "@/lib/avize";
import { ensureAvizAnExists, getAvizeAniValues } from "@/lib/avize-data";
import { createAvizCavitate } from "../actions";
import { AvizeForm } from "../AvizeForm";

export const metadata: Metadata = { title: "Aviz nou" };

type PageProps = {
  searchParams: Promise<{ an?: string }>;
};

export default async function AdminAvizNouPage({ searchParams }: PageProps) {
  await requireAdministrator();
  const { an: anParam } = await searchParams;
  const years = await getAvizeAniValues();

  if (!anParam && years.length > 0) {
    redirect(avizeNouHref(resolveAvizListAn(null, years)));
  }

  const an = parseAvizAnParam(anParam);
  if (an == null || !(await ensureAvizAnExists(an))) {
    notFound();
  }

  return (
    <AdminShell toolbarStart={<AdminToolbarBack href={avizeListHref(an)} />}>
      <AdminPageIntro
        title="Aviz nou"
        description={`Adaugă o cavitate în registrul pentru ${an}.`}
      />
      <AdminBentoTile className="p-6 sm:p-8">
        <AvizeForm action={createAvizCavitate} an={an} submitLabel="Adaugă" />
      </AdminBentoTile>
    </AdminShell>
  );
}