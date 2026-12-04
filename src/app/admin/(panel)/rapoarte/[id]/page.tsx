import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CalendarDaysIcon, PencilIcon } from "lucide-react";
import { AdminToolbarBack } from "@/app/admin/_components/AdminToolbarBack";
import { AdminPageIntro } from "@/app/admin/_components/AdminPageIntro";
import { AdminShell } from "@/app/admin/_components/AdminShell";
import { Button } from "@/components/admin-ui/button";
import { requireAdmin } from "@/lib/admin/auth";
import { canUserCompleteRaport } from "@/lib/rapoarte-tura-intocmit";
import { RaportTuraCompletareManageButtons } from "../RaportTuraCompletareManageButtons";
import {
  findRaportTuraCompletareForUser,
  getRaportTuraCompletari,
} from "@/lib/rapoarte-tura-completari-data";
import {
  raportTuraCompletareGalerieUrls,
  raportTuraListTitle,
  raportTuraPerioadaLabel,
  raportTuraUserHasCompletareRow,
  RAPOARTE_TURA_ADMIN_PATH,
} from "@/lib/rapoarte-tura";
import { getMembriForAdmin } from "@/lib/member/data";
import { normalizeParticipantKey } from "@/lib/member/picker";
import { adminMembruInactivProfilePath, adminMembruProfilePath } from "@/lib/member/paths";
import { buildMembruProfileLookups } from "@/lib/member/profile-lookup";
import { getPesteriClubForRaport } from "@/lib/rapoarte-tura-pesteri-club-data";
import { getRaportTuraEntryById } from "@/lib/rapoarte-tura-data";
import { DownloadRaportTuraButton } from "../DownloadRaportTuraButton";
import { RaportTuraDriveLinkButton } from "../RaportTuraDriveLinkButton";
import { RaportTuraDetail } from "../RaportTuraDetail";

function parseId(raw: string) {
  const id = Number(raw);
  return Number.isInteger(id) && id > 0 ? id : null;
}

export async function generateMetadata({
  params,
}: PageProps<"/admin/rapoarte/[id]">): Promise<Metadata> {
  const { id } = await params;
  const parsed = parseId(id);
  const entry = parsed ? await getRaportTuraEntryById(parsed) : null;

  return {
    title: entry ? raportTuraListTitle(entry) : "Raport de tură",
  };
}

export default async function RaportTuraDetailPage({
  params,
}: PageProps<"/admin/rapoarte/[id]">) {
  const session = await requireAdmin();

  const { id } = await params;
  const parsed = parseId(id);
  if (!parsed) {
    notFound();
  }

  const [entry, pesteriClub, completari, membri] = await Promise.all([
    getRaportTuraEntryById(parsed),
    getPesteriClubForRaport(parsed),
    getRaportTuraCompletari(parsed),
    getMembriForAdmin(),
  ]);
  const membriLookups = buildMembruProfileLookups(membri);
  if (!entry) {
    notFound();
  }

  const title = raportTuraListTitle(entry);
  const editHref = `${RAPOARTE_TURA_ADMIN_PATH}/${entry.id}/edit`;
  const detailPath = `${RAPOARTE_TURA_ADMIN_PATH}/${entry.id}`;
  const canComplete = await canUserCompleteRaport(
    entry.intocmit,
    session.email,
    session.userId,
  );
  const myCompletare = findRaportTuraCompletareForUser(completari, session.userId);

  return (
    <AdminShell
      toolbarStart={<AdminToolbarBack href={RAPOARTE_TURA_ADMIN_PATH} />}
    >
      <AdminPageIntro
        title={title}
        className="raport-detail-header"
        description={<span className="inline-flex items-center gap-2"><CalendarDaysIcon className="size-4" aria-hidden />{raportTuraPerioadaLabel(entry)}</span>}
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <DownloadRaportTuraButton raportId={entry.id} />
            <RaportTuraDriveLinkButton entry={entry} />
            {canComplete || myCompletare ? (
              <RaportTuraCompletareManageButtons
                raportId={entry.id}
                defaultValue={myCompletare?.completare ?? ""}
                defaultGalerie={raportTuraCompletareGalerieUrls(myCompletare ?? { galerie: [] })}
                hasUserCompletare={raportTuraUserHasCompletareRow(myCompletare)}
                canAddCompletare={canComplete}
                formKey={`${entry.id}:${myCompletare?.updated_at ?? "new"}:${session.userId}`}
                revalidatePath={detailPath}
              />
            ) : null}
            <Button nativeButton={false} render={<Link href={editHref} />}>
              <PencilIcon />
              Editează
            </Button>
          </div>
        }
      />
      <RaportTuraDetail
        entry={entry}
        pesteriClub={pesteriClub}
        completari={completari}
        membriLookups={membriLookups}
        viewerUserId={session.userId}
        completareRevalidatePath={detailPath}
        canAddCompletare={canComplete}
        membruProfileHref={adminMembruProfilePath}
        inactiveMembruProfileHref={(name) =>
          adminMembruInactivProfilePath(normalizeParticipantKey(name))
        }
      />
    </AdminShell>
  );
}
