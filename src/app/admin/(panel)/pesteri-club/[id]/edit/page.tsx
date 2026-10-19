import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeftIcon } from "lucide-react";
import { AdminFormPanel } from "@/app/admin/_components/AdminFormPanel";
import { AdminPageIntro } from "@/app/admin/_components/AdminPageIntro";
import { AdminShell } from "@/app/admin/_components/AdminShell";
import { Button } from "@/components/admin-ui/button";
import { requireAdmin } from "@/lib/admin/auth";
import { pesteraClubListTitle, PESTERI_CLUB_ADMIN_PATH } from "@/lib/pesteri-club";
import { getPesteraClubEntryById } from "@/lib/pesteri-club-data";
import { updatePesteraClubEntry } from "../../actions";
import { DeletePesteraClubButton } from "../../DeletePesteraClubButton";
import { PesteraClubEditForm } from "../../PesteraClubEditForm";

function parseId(raw: string) {
  const id = Number(raw);
  return Number.isInteger(id) && id > 0 ? id : null;
}

export async function generateMetadata({
  params,
}: PageProps<"/admin/pesteri-club/[id]/edit">): Promise<Metadata> {
  const { id } = await params;
  const parsed = parseId(id);
  if (!parsed) {
    return { title: "Registru peșteri" };
  }
  const entry = await getPesteraClubEntryById(parsed);
  return {
    title: entry ? `Editează: ${pesteraClubListTitle(entry)}` : "Registru peșteri",
  };
}

export default async function EditPesteraClubPage({
  params,
}: PageProps<"/admin/pesteri-club/[id]/edit">) {
  const session = await requireAdmin();
  const { id: rawId } = await params;
  const id = parseId(rawId);
  if (!id) {
    notFound();
  }

  const entry = await getPesteraClubEntryById(id);
  if (!entry) {
    notFound();
  }

  const title = pesteraClubListTitle(entry);
  const boundUpdate = updatePesteraClubEntry.bind(null, id);
  const detailHref = `${PESTERI_CLUB_ADMIN_PATH}/${id}`;

  return (
    <AdminShell
      toolbarStart={
        <Button variant="outline" nativeButton={false} render={<Link href={detailHref} />}>
          <ArrowLeftIcon />
          Înapoi
        </Button>
      }
      toolbar={
        session.canDeleteClubEntries ? (
          <DeletePesteraClubButton id={entry.id} label={title} appearance="full" />
        ) : undefined
      }
    >
      <AdminPageIntro
        title={`Editează: ${title}`}
        description="Nume, locație, hărți și fișe de echipare."
      />
      <AdminFormPanel>
        <PesteraClubEditForm
          action={boundUpdate}
          entry={entry}
          submitLabel="Salvează"
          cancelHref={detailHref}
        />
      </AdminFormPanel>
    </AdminShell>
  );
}
