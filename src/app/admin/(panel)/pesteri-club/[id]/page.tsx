import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PencilIcon } from "lucide-react";
import { AdminToolbarBack } from "@/app/admin/_components/AdminToolbarBack";
import { PesteraClubMetaSection } from "../PesteraClubMetaSection";
import { AdminPageIntro } from "@/app/admin/_components/AdminPageIntro";
import { AdminShell } from "@/app/admin/_components/AdminShell";
import { Button } from "@/components/admin-ui/button";
import { requireAdmin } from "@/lib/admin/auth";
import {
  getArticoleForPesteraClub,
  getPesteriClubMapForArticole,
  type PesteraClubLinkSummary,
} from "@/lib/articol-membru-pesteri-club-data";
import {
  getPesteriClubMapForRapoarte,
  getRapoarteForPesteraClub,
} from "@/lib/rapoarte-tura-pesteri-club-data";
import { PesteraClubRapoarteArticoleTabs } from "../PesteraClubRapoarteArticoleTabs";
import { pesteraClubListTitle, PESTERI_CLUB_ADMIN_PATH } from "@/lib/pesteri-club";
import { getPesteraClubEntryById } from "@/lib/pesteri-club-data";

function mapToRecord(
  map: Map<number, PesteraClubLinkSummary[]>,
): Record<number, PesteraClubLinkSummary[]> {
  return Object.fromEntries(map) as Record<number, PesteraClubLinkSummary[]>;
}

function parseId(raw: string) {
  const id = Number(raw);
  return Number.isInteger(id) && id > 0 ? id : null;
}

export async function generateMetadata({
  params,
}: PageProps<"/admin/pesteri-club/[id]">): Promise<Metadata> {
  const { id } = await params;
  const parsed = parseId(id);
  if (!parsed) {
    return { title: "Registru peșteri" };
  }
  const entry = await getPesteraClubEntryById(parsed);
  return { title: entry ? pesteraClubListTitle(entry) : "Registru peșteri" };
}

export default async function PesteraClubDetailPage({
  params,
}: PageProps<"/admin/pesteri-club/[id]">) {
  await requireAdmin();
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
  const editHref = `${PESTERI_CLUB_ADMIN_PATH}/${id}/edit`;
  const [rapoarte, articole] = await Promise.all([
    getRapoarteForPesteraClub(id),
    getArticoleForPesteraClub(id),
  ]);
  const [pesteriByRaport, pesteriByArticol] = await Promise.all([
    rapoarte.length > 0
      ? getPesteriClubMapForRapoarte(rapoarte.map((raport) => raport.id))
      : Promise.resolve(new Map()),
    articole.length > 0
      ? getPesteriClubMapForArticole(articole.map((articol) => articol.id))
      : Promise.resolve(new Map()),
  ]);

  return (
    <AdminShell
      toolbarStart={<AdminToolbarBack href={PESTERI_CLUB_ADMIN_PATH} />}
    >
      <AdminPageIntro
        title={title}
        description="Registru intern — rapoarte de tură și articole legate de această peșteră."
        actions={
          <Button nativeButton={false} render={<Link href={editHref} />}>
            <PencilIcon />
            Editează
          </Button>
        }
      />

      <div className="flex flex-col gap-6">
        <PesteraClubMetaSection entry={entry} />
        <PesteraClubRapoarteArticoleTabs
          rapoarte={rapoarte}
          pesteriByRaport={mapToRecord(pesteriByRaport)}
          articole={articole}
          pesteriByArticol={mapToRecord(pesteriByArticol)}
        />
      </div>
    </AdminShell>
  );
}

