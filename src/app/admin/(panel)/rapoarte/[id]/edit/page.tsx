import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { AdminFormPanel } from "@/app/admin/_components/AdminFormPanel";
import { AdminPageIntro } from "@/app/admin/_components/AdminPageIntro";
import { AdminShell } from "@/app/admin/_components/AdminShell";
import { requireAdmin } from "@/lib/admin/auth";
import { raportTuraListTitle, RAPOARTE_TURA_ADMIN_PATH } from "@/lib/rapoarte-tura";
import { getMembriForRapoartePicker } from "@/lib/member/data";
import { membriToPickerOptions } from "@/lib/member/picker";
import { getPesteriClubEntries } from "@/lib/pesteri-club-data";
import { getPesteraClubIdsForRaport } from "@/lib/rapoarte-tura-pesteri-club-data";
import { getRaportTuraEntryById } from "@/lib/rapoarte-tura-data";
import { updateRaportTuraEntry } from "../../actions";
import { DeleteRaportTuraButton } from "../../DeleteRaportTuraButton";
import { RaportTuraForm } from "../../RaportTuraForm";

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
}: PageProps<"/admin/rapoarte/[id]/edit">): Promise<Metadata> {
  const { id } = await params;
  const parsed = parseId(id);
  const entry = parsed ? await getRaportTuraEntryById(parsed) : null;

  return {
    title: entry ? `Editează: ${raportTuraListTitle(entry)}` : "Editează raport",
  };
}

export default async function EditRaportTuraPage({
  params,
}: PageProps<"/admin/rapoarte/[id]/edit">) {
  const session = await requireAdmin();

  const { id } = await params;
  const parsed = parseId(id);
  if (!parsed) {
    notFound();
  }

  const [entry, pesteriClub, pesteriClubIds, membri] = await Promise.all([
    getRaportTuraEntryById(parsed),
    getPesteriClubEntries(),
    getPesteraClubIdsForRaport(parsed),
    getMembriForRapoartePicker(),
  ]);
  const membriOptions = membriToPickerOptions(membri);
  if (!entry) {
    notFound();
  }

  const pesteriClubOptions = pesteriClub.map((p) => ({
    id: p.id,
    nume: p.nume,
    slug: p.slug,
  }));

  const action = updateRaportTuraEntry.bind(null, entry.id);
  const detailHref = `${RAPOARTE_TURA_ADMIN_PATH}/${entry.id}`;

  return (
    <AdminShell>
      <AdminPageIntro
        title={`Editează: ${raportTuraListTitle(entry)}`}
        description={`Ultima modificare: ${dateFormatter.format(new Date(entry.updated_at))}`}
        actions={
          session.canDeleteClubEntries ? (
            <DeleteRaportTuraButton
              id={entry.id}
              label={raportTuraListTitle(entry)}
              appearance="full"
            />
          ) : undefined
        }
      />
      <AdminFormPanel>
        <RaportTuraForm
          action={action}
          entry={entry}
          pesteriClubOptions={pesteriClubOptions}
          defaultPesteriClubIds={pesteriClubIds}
          membriOptions={membriOptions}
          submitLabel="Salvează"
          cancelHref={detailHref}
        />
      </AdminFormPanel>
    </AdminShell>
  );
}
