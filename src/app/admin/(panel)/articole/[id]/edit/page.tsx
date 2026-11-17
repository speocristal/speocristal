import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { AdminFormPanel } from "@/app/admin/_components/AdminFormPanel";
import { AdminPageIntro } from "@/app/admin/_components/AdminPageIntro";
import { AdminShell } from "@/app/admin/_components/AdminShell";
import { requireAdmin } from "@/lib/admin/auth";
import { canManageArticolMembruOnPanel } from "@/lib/articol-membru-permissions";
import {
  ARTICOLE_MEMBRU_ADMIN_PATH,
  articolMembruListTitle,
} from "@/lib/articol-membru";
import { getArticolMembruById } from "@/lib/articol-membru-data";
import { getPesteraClubIdsForArticol } from "@/lib/articol-membru-pesteri-club-data";
import { getMembriForRapoartePicker } from "@/lib/member/data";
import { membriToPickerOptions } from "@/lib/member/picker";
import { getPesteriClubEntries } from "@/lib/pesteri-club-data";
import { updateArticolMembru } from "../../actions";
import { ArticolMembruForm } from "../../ArticolMembruForm";

function parseId(raw: string) {
  const id = Number(raw);
  return Number.isInteger(id) && id > 0 ? id : null;
}

export async function generateMetadata({
  params,
}: PageProps<"/admin/articole/[id]/edit">): Promise<Metadata> {
  const { id } = await params;
  const parsed = parseId(id);
  const entry = parsed ? await getArticolMembruById(parsed) : null;
  return { title: entry ? `Editează: ${articolMembruListTitle(entry)}` : "Editează articol" };
}

export default async function EditArticolPage({
  params,
}: PageProps<"/admin/articole/[id]/edit">) {
  const session = await requireAdmin();
  const { id } = await params;
  const parsed = parseId(id);
  if (!parsed) {
    notFound();
  }

  const [entry, pesteriClub, pesteriClubIds, membri] = await Promise.all([
    getArticolMembruById(parsed),
    getPesteriClubEntries(),
    getPesteraClubIdsForArticol(parsed),
    getMembriForRapoartePicker(),
  ]);

  if (!entry) {
    notFound();
  }

  if (!canManageArticolMembruOnPanel(session, entry.creat_de)) {
    notFound();
  }

  const action = updateArticolMembru.bind(null, entry.id);

  return (
    <AdminShell>
      <AdminPageIntro title={`Editează: ${articolMembruListTitle(entry)}`} />
      <AdminFormPanel>
        <ArticolMembruForm
          action={action}
          entry={entry}
          membriOptions={membriToPickerOptions(membri)}
          pesteriClubOptions={pesteriClub.map((p) => ({ id: p.id, nume: p.nume, slug: p.slug }))}
          defaultPesteriClubIds={pesteriClubIds}
          submitLabel="Salvează"
          cancelHref={`${ARTICOLE_MEMBRU_ADMIN_PATH}/${entry.id}`}
        />
      </AdminFormPanel>
    </AdminShell>
  );
}