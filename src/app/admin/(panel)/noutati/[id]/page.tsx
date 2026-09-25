import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { AdminFormPanel } from "@/app/admin/_components/AdminFormPanel";
import { AdminPageIntro } from "@/app/admin/_components/AdminPageIntro";
import { AdminShell } from "@/app/admin/_components/AdminShell";
import { requireAdmin } from "@/lib/admin/auth";
import { getNoutateEntryById } from "@/lib/noutati-data";
import { updateNoutateEntry } from "../actions";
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
  const entry = parsed ? await getNoutateEntryById(parsed) : null;

  return {
    title: entry ? `Editează: ${entry.titlu}` : "Editează noutate",
  };
}

export default async function EditNoutatePage({
  params,
}: PageProps<"/admin/noutati/[id]">) {
  await requireAdmin();

  const { id } = await params;
  const parsed = parseId(id);
  if (!parsed) {
    notFound();
  }

  const entry = await getNoutateEntryById(parsed);
  if (!entry) {
    notFound();
  }

  const action = updateNoutateEntry.bind(null, entry.id);

  return (
    <AdminShell>
      <AdminPageIntro
        title={`Editează: ${entry.titlu}`}
        description={`Ultima modificare: ${dateFormatter.format(new Date(entry.updated_at))}`}
        actions={
          <DeleteNoutateButton id={entry.id} label={entry.titlu} appearance="full" />
        }
      />
      <AdminFormPanel>
        <NoutateForm action={action} entry={entry} submitLabel="Salvează" />
      </AdminFormPanel>
    </AdminShell>
  );
}
