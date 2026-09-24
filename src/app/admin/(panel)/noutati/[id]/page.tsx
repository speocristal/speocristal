import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Card, CardContent } from "@/components/admin-ui/card";
import { requireAdmin } from "@/lib/admin/auth";
import { getNoutateEntryById } from "@/lib/noutati-data";
import { PageHeader } from "../../../_components/PageHeader";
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
    <div className="mx-auto w-full max-w-4xl">
      <PageHeader
        title={`Editează: ${entry.titlu}`}
        description={`Ultima modificare: ${dateFormatter.format(new Date(entry.updated_at))}`}
      >
        <DeleteNoutateButton id={entry.id} label={entry.titlu} appearance="full" />
      </PageHeader>
      <Card>
        <CardContent>
          <NoutateForm action={action} entry={entry} submitLabel="Salvează" />
        </CardContent>
      </Card>
    </div>
  );
}
