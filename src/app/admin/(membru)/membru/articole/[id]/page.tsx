import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CalendarDaysIcon, PencilIcon } from "lucide-react";
import { AdminToolbarBack } from "@/app/admin/_components/AdminToolbarBack";
import { AdminPageIntro } from "@/app/admin/_components/AdminPageIntro";
import { AdminShell } from "@/app/admin/_components/AdminShell";
import { Button } from "@/components/admin-ui/button";
import { ArticolMembruDetail } from "@/app/admin/(panel)/articole/ArticolMembruDetail";
import { articolMembruDataLabel, articolMembruListTitle } from "@/lib/articol-membru";
import { getArticolMembruById } from "@/lib/articol-membru-data";
import { getPesteriClubForArticol } from "@/lib/articol-membru-pesteri-club-data";
import { requireApprovedMember } from "@/lib/member/auth";
import { getMembriDirectorClub } from "@/lib/member/data";
import { memberMembruProfilePath } from "@/lib/member/paths";
import { buildMembruProfileLookups } from "@/lib/member/profile-lookup";
import { canManageArticolMembruAsMember } from "@/lib/articol-membru-permissions";
import { DeleteArticolMembruButton } from "@/app/admin/(panel)/articole/DeleteArticolMembruButton";
import { MEMBER_ARTICOLE_PATH, MEMBER_PESTERI_CLUB_PATH } from "@/lib/member/paths";

function parseId(raw: string) {
  const id = Number(raw);
  return Number.isInteger(id) && id > 0 ? id : null;
}

export async function generateMetadata({
  params,
}: PageProps<"/admin/membru/articole/[id]">): Promise<Metadata> {
  const { id } = await params;
  const parsed = parseId(id);
  const entry = parsed ? await getArticolMembruById(parsed) : null;
  return { title: entry ? articolMembruListTitle(entry) : "Articol" };
}

export default async function MemberArticolDetailPage({
  params,
}: PageProps<"/admin/membru/articole/[id]">) {
  const { session } = await requireApprovedMember();
  const { id } = await params;
  const parsed = parseId(id);
  if (!parsed) {
    notFound();
  }

  const [entry, pesteriClub, director] = await Promise.all([
    getArticolMembruById(parsed),
    getPesteriClubForArticol(parsed),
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

  const canManage = canManageArticolMembruAsMember(session, entry.creat_de);
  const editHref = `${MEMBER_ARTICOLE_PATH}/${parsed}/edit`;
  const title = articolMembruListTitle(entry);

  return (
    <AdminShell toolbarStart={<AdminToolbarBack href={MEMBER_ARTICOLE_PATH} />}>
      <AdminPageIntro
        title={title}
        className="raport-detail-header"
        description={
          <span className="inline-flex items-center gap-2">
            <CalendarDaysIcon className="size-4" aria-hidden />
            {articolMembruDataLabel(entry.data_articol)}
          </span>
        }
        actions={
          canManage ? (
            <div className="flex flex-wrap items-center gap-2">
              <Button nativeButton={false} render={<Link href={editHref} />}>
                <PencilIcon />
                Editează
              </Button>
              <DeleteArticolMembruButton id={parsed} label={title} />
            </div>
          ) : undefined
        }
      />
      <ArticolMembruDetail
        entry={entry}
        pesteriClub={pesteriClub}
        pesteraLinkBase={MEMBER_PESTERI_CLUB_PATH}
        membriLookups={membriLookups}
        membruProfileHref={memberMembruProfilePath}
      />
    </AdminShell>
  );
}