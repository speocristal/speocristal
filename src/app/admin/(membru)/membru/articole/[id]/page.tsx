import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PencilIcon } from "lucide-react";
import { AdminToolbarBack } from "@/app/admin/_components/AdminToolbarBack";
import { AdminPageIntro } from "@/app/admin/_components/AdminPageIntro";
import { AdminShell } from "@/app/admin/_components/AdminShell";
import { Button } from "@/components/admin-ui/button";
import { ArticolMembruDetail } from "@/app/admin/(panel)/articole/ArticolMembruDetail";
import { articolMembruListTitle } from "@/lib/articol-membru";
import { getArticolMembruById } from "@/lib/articol-membru-data";
import { getPesteriClubForArticol } from "@/lib/articol-membru-pesteri-club-data";
import { requireApprovedMember } from "@/lib/member/auth";
import { canManageArticolMembruAsMember } from "@/lib/articol-membru-permissions";
import { DeleteArticolMembruButton } from "@/app/admin/(panel)/articole/DeleteArticolMembruButton";
import { MEMBER_ARTICOLE_PATH } from "@/lib/member/paths";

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

  const [entry, pesteriClub] = await Promise.all([
    getArticolMembruById(parsed),
    getPesteriClubForArticol(parsed),
  ]);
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
      <ArticolMembruDetail entry={entry} pesteriClub={pesteriClub} pesteraLinkBase={null} />
    </AdminShell>
  );
}