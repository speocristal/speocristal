import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { AdminFormPanel } from "@/app/admin/_components/AdminFormPanel";
import { AdminPageIntro } from "@/app/admin/_components/AdminPageIntro";
import { AdminShell } from "@/app/admin/_components/AdminShell";
import { VersiuniAnterioare } from "@/app/admin/_components/versiuni/VersiuniAnterioare";
import { requireModeratorPanel } from "@/lib/admin/auth";
import { getPesteraEntryById } from "@/lib/pesteri-data";
import { updatePesteraEntry } from "../actions";
import { DeletePesteraButton } from "../DeletePesteraButton";
import { PesteraForm } from "../PesteraForm";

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
}: PageProps<"/admin/pesteri/[id]">): Promise<Metadata> {
  const { id } = await params;
  const parsed = parseId(id);
  const entry = parsed ? await getPesteraEntryById(parsed) : null;

  return {
    title: entry ? `Editează: ${entry.titlu}` : "Editează peșteră",
  };
}

export default async function EditPesteraPage({
  params,
}: PageProps<"/admin/pesteri/[id]">) {
  await requireModeratorPanel();

  const { id } = await params;
  const parsed = parseId(id);
  if (!parsed) {
    notFound();
  }

  const entry = await getPesteraEntryById(parsed);
  if (!entry) {
    notFound();
  }

  const action = updatePesteraEntry.bind(null, entry.id);

  return (
    <AdminShell section="pesteri">
      <AdminPageIntro
        title={`Editează: ${entry.titlu}`}
        description={`Ultima modificare: ${dateFormatter.format(new Date(entry.updated_at))}`}
        actions={
          <DeletePesteraButton id={entry.id} label={entry.titlu} appearance="full" />
        }
      />
      <AdminFormPanel>
        <PesteraForm action={action} entry={entry} submitLabel="Salvează" />
      </AdminFormPanel>
      <VersiuniAnterioare entitate="pestera" entitateId={entry.id} />
    </AdminShell>
  );
}
