import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { AdminFormPanel } from "@/app/admin/_components/AdminFormPanel";
import { AdminPageIntro } from "@/app/admin/_components/AdminPageIntro";
import { AdminShell } from "@/app/admin/_components/AdminShell";
import { VersiuniAnterioare } from "@/app/admin/_components/versiuni/VersiuniAnterioare";
import { requireModeratorPanel } from "@/lib/admin/auth";
import { getPesteraIdsForNoutate } from "@/lib/noutati-pesteri-data";
import { getNoutateEntryByIdAdmin } from "@/lib/noutati-data";
import { getPesteriEntries } from "@/lib/pesteri-data";
import { updateNoutateEntry } from "../actions";
import { toPesteraOptions } from "../pestera-options";
import { DeleteNoutateButton } from "../DeleteNoutateButton";
import { NoutateForm } from "../NoutateForm";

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
}: PageProps<"/admin/noutati/[id]">): Promise<Metadata> {
  const { id } = await params;
  const parsed = parseId(id);
  const entry = parsed ? await getNoutateEntryByIdAdmin(parsed) : null;

  return {
    title: entry ? `Editează: ${entry.titlu}` : "Editează noutate",
  };
}

export default async function EditNoutatePage({
  params,
}: PageProps<"/admin/noutati/[id]">) {
  await requireModeratorPanel();

  const { id } = await params;
  const parsed = parseId(id);
  if (!parsed) {
    notFound();
  }

  const [entry, pesteraOptions, defaultPesteraIds] = await Promise.all([
    getNoutateEntryByIdAdmin(parsed),
    getPesteriEntries().then(toPesteraOptions),
    getPesteraIdsForNoutate(parsed),
  ]);

  if (!entry) {
    notFound();
  }

  const action = updateNoutateEntry.bind(null, entry.id);

  return (
    <AdminShell section="noutati">
      <AdminPageIntro
        title={`Editează: ${entry.titlu}`}
        description={`Ultima modificare: ${dateFormatter.format(new Date(entry.updated_at))}`}
        actions={
          <DeleteNoutateButton id={entry.id} label={entry.titlu} appearance="full" />
        }
      />
      <AdminFormPanel>
        <NoutateForm
          action={action}
          entry={entry}
          pesteraOptions={pesteraOptions}
          defaultPesteraIds={defaultPesteraIds}
          submitLabel="Salvează"
        />
      </AdminFormPanel>
      <VersiuniAnterioare entitate="noutate" entitateId={entry.id} />
    </AdminShell>
  );
}
