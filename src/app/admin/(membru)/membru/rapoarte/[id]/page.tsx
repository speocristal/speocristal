import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeftIcon } from "lucide-react";
import { AdminPageIntro } from "@/app/admin/_components/AdminPageIntro";
import { AdminShell } from "@/app/admin/_components/AdminShell";
import { Button } from "@/components/admin-ui/button";
import { RaportTuraDetail } from "@/app/admin/(panel)/rapoarte/RaportTuraDetail";
import { RaportTuraCompletareDialog } from "@/app/admin/(panel)/rapoarte/RaportTuraCompletareDialog";
import { RaportTuraDriveLinkButton } from "@/app/admin/(panel)/rapoarte/RaportTuraDriveLinkButton";
import { requireApprovedMember } from "@/lib/member/auth";
import { canUserCompleteRaport } from "@/lib/rapoarte-tura-intocmit";
import { MEMBER_RAPOARTE_PATH } from "@/lib/member/auth";
import {
  findRaportTuraCompletareForUser,
  getRaportTuraCompletari,
} from "@/lib/rapoarte-tura-completari-data";
import {
  raportTuraCompletareGalerieUrls,
  raportTuraListTitle,
  raportTuraUserHasCompletareRow,
} from "@/lib/rapoarte-tura";
import { getMembriDirectorClub } from "@/lib/member/data";
import { memberMembruProfilePath } from "@/lib/member/paths";
import { buildMembruProfileLookups } from "@/lib/member/profile-lookup";
import { getPesteriClubForRaport } from "@/lib/rapoarte-tura-pesteri-club-data";
import { getRaportTuraEntryById } from "@/lib/rapoarte-tura-data";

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
  const entry = parsed ? await getRaportTuraEntryById(parsed) : null;

  return {
    title: entry ? raportTuraListTitle(entry) : "Raport de tură",
  };
}

export default async function MemberRaportDetailPage({ params }: PageParams) {
  const { session, member } = await requireApprovedMember();

  const { id } = await params;
  const parsed = parseId(id);
  if (!parsed) {
    notFound();
  }

  const [entry, pesteriClub, completari, director] = await Promise.all([
    getRaportTuraEntryById(parsed),
    getPesteriClubForRaport(parsed),
    getRaportTuraCompletari(parsed),
    getMembriDirectorClub(),
  ]);
  const membriLookups = buildMembruProfileLookups(
    director.map((row) => ({
      id: row.id,
      userId: row.userId,
      email: row.email,
      prenume: row.prenume,
      nume: row.nume,
      avatarUrl: row.avatarUrl,
    })),
  );
  if (!entry) {
    notFound();
  }

  const detailPath = `${MEMBER_RAPOARTE_PATH}/${entry.id}`;
  const viewerUserId = member.userId ?? session.userId;
  const canComplete = await canUserCompleteRaport(
    entry.intocmit,
    session.email,
    viewerUserId,
  );
  const myCompletare = findRaportTuraCompletareForUser(completari, viewerUserId);

  return (
    <AdminShell
      toolbarStart={
        <Button
          variant="outline"
          nativeButton={false}
          render={<Link href={MEMBER_RAPOARTE_PATH} />}
        >
          <ArrowLeftIcon />
          Înapoi
        </Button>
      }
    >
      <AdminPageIntro
        title={raportTuraListTitle(entry)}
        description={`Ultima modificare: ${dateFormatter.format(new Date(entry.updated_at))}`}
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <RaportTuraDriveLinkButton entry={entry} />
            {canComplete ? (
              <RaportTuraCompletareDialog
                raportId={entry.id}
                defaultValue={myCompletare?.completare ?? ""}
                defaultGalerie={raportTuraCompletareGalerieUrls(myCompletare ?? { galerie: [] })}
                hasUserCompletare={raportTuraUserHasCompletareRow(myCompletare)}
                formKey={`${entry.id}:${myCompletare?.updated_at ?? "new"}:${viewerUserId}`}
                revalidatePath={detailPath}
              />
            ) : null}
          </div>
        }
      />
      <RaportTuraDetail
        entry={entry}
        pesteriClub={pesteriClub}
        completari={completari}
        membriLookups={membriLookups}
        membruProfileHref={memberMembruProfilePath}
      />
    </AdminShell>
  );
}
