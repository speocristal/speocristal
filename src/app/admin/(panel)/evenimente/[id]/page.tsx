import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { AdminFormPanel } from "@/app/admin/_components/AdminFormPanel";
import { AdminPageIntro } from "@/app/admin/_components/AdminPageIntro";
import { AdminShell } from "@/app/admin/_components/AdminShell";
import { requireModeratorPanel } from "@/lib/admin/auth";
import { formatEvenimentInterval } from "@/lib/evenimente";
import { getEvenimentEntryById } from "@/lib/evenimente-data";
import { updateEvenimentEntry } from "../actions";
import { DeleteEvenimentButton } from "../DeleteEvenimentButton";
import { EvenimentForm } from "../EvenimentForm";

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

type PageParams = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: PageParams): Promise<Metadata> {
  const { id } = await params;
  const parsed = parseId(id);
  const entry = parsed ? await getEvenimentEntryById(parsed) : null;

  return {
    title: entry ? `Editează: ${entry.titlu}` : "Editează eveniment",
  };
}

export default async function EditEvenimentPage({ params }: PageParams) {
  await requireModeratorPanel();

  const { id } = await params;
  const parsed = parseId(id);
  if (!parsed) {
    notFound();
  }

  const entry = await getEvenimentEntryById(parsed);
  if (!entry) {
    notFound();
  }

  const action = updateEvenimentEntry.bind(null, entry.id);

  return (
    <AdminShell section="evenimente">
      <AdminPageIntro
        title={`Editează: ${entry.titlu}`}
        description={
          <>
            {formatEvenimentInterval(entry)} · ultima modificare:{" "}
            {dateFormatter.format(new Date(entry.updated_at))}
          </>
        }
        actions={
          <DeleteEvenimentButton id={entry.id} label={entry.titlu} appearance="full" />
        }
      />
      <AdminFormPanel>
        <EvenimentForm action={action} entry={entry} submitLabel="Salvează" />
      </AdminFormPanel>
    </AdminShell>
  );
}
