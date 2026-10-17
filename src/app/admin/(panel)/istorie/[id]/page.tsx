import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { AdminFormPanel } from "@/app/admin/_components/AdminFormPanel";
import { AdminPageIntro } from "@/app/admin/_components/AdminPageIntro";
import { AdminShell } from "@/app/admin/_components/AdminShell";
import { requireModeratorPanel } from "@/lib/admin/auth";
import { formatAn } from "@/lib/istorie";
import { getIstorieEntryById } from "@/lib/istorie-data";
import { updateIstorieEntry } from "../actions";
import { DeleteIstorieButton } from "../DeleteIstorieButton";
import { IstorieForm } from "../IstorieForm";

const dateFormatter = new Intl.DateTimeFormat("ro-RO", {
  day: "numeric",
  month: "long",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
});

function parseId(raw: string) {
  const id = Number(raw);
  return Number.isInteger(id) && id > 0 ? id : null;
}

export async function generateMetadata({
  params,
}: PageProps<"/admin/istorie/[id]">): Promise<Metadata> {
  const { id } = await params;
  const parsed = parseId(id);
  const entry = parsed ? await getIstorieEntryById(parsed) : null;

  return {
    title: entry ? `Editează ${formatAn(entry.an, entry.an_sfarsit)}` : "Editează",
  };
}

export default async function EditIstoriePage({
  params,
}: PageProps<"/admin/istorie/[id]">) {
  await requireModeratorPanel();

  const { id } = await params;
  const parsed = parseId(id);
  if (!parsed) {
    notFound();
  }

  const entry = await getIstorieEntryById(parsed);
  if (!entry) {
    notFound();
  }

  const label = formatAn(entry.an, entry.an_sfarsit);
  const action = updateIstorieEntry.bind(null, entry.id);

  return (
    <AdminShell section="istorie">
      <AdminPageIntro
        title={`Editează ${label}`}
        description={`Ultima modificare: ${dateFormatter.format(new Date(entry.updated_at))}`}
        actions={<DeleteIstorieButton id={entry.id} label={label} appearance="full" />}
      />
      <AdminFormPanel>
        <IstorieForm action={action} entry={entry} submitLabel="Salvează" />
      </AdminFormPanel>
    </AdminShell>
  );
}
