import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CalendarDaysIcon, PencilIcon } from "lucide-react";
import { AdminToolbarBack } from "@/app/admin/_components/AdminToolbarBack";
import { AdminPageIntro } from "@/app/admin/_components/AdminPageIntro";
import { AdminShell } from "@/app/admin/_components/AdminShell";
import { Button } from "@/components/admin-ui/button";
import { requireAdmin } from "@/lib/admin/auth";
import { canManageArticolMembruOnPanel } from "@/lib/articol-membru-permissions";
import { DeleteArticolMembruButton } from "../DeleteArticolMembruButton";
import {
  ARTICOLE_MEMBRU_ADMIN_PATH,
  articolMembruDataLabel,
  articolMembruListTitle,
} from "@/lib/articol-membru";
import { getMembriForAdmin } from "@/lib/member/data";
import { normalizeParticipantKey } from "@/lib/member/picker";
import { adminMembruInactivProfilePath, adminMembruProfilePath } from "@/lib/member/paths";
import { buildMembruProfileLookups } from "@/lib/member/profile-lookup";
import { getArticolMembruById } from "@/lib/articol-membru-data";
import { getPesteriClubForArticol } from "@/lib/articol-membru-pesteri-club-data";
import { ArticolMembruDetail } from "../ArticolMembruDetail";

function parseId(raw: string) {
  const id = Number(raw);
  return Number.isInteger(id) && id > 0 ? id : null;
}

export async function generateMetadata({
  params,
}: PageProps<"/admin/articole/[id]">): Promise<Metadata> {
  const { id } = await params;
  const parsed = parseId(id);
  const entry = parsed ? await getArticolMembruById(parsed) : null;
  return { title: entry ? articolMembruListTitle(entry) : "Articol" };
}

export default async function AdminArticolDetailPage({
  params,
}: PageProps<"/admin/articole/[id]">) {
  const session = await requireAdmin();
  const { id } = await params;
  const parsed = parseId(id);
  if (!parsed) {
    notFound();
  }

  const [entry, pesteriClub, membri] = await Promise.all([
    getArticolMembruById(parsed),
    getPesteriClubForArticol(parsed),
    getMembriForAdmin(),
  ]);
  const membriLookups = buildMembruProfileLookups(membri);
  if (!entry) {
    notFound();
  }

  const canManage = canManageArticolMembruOnPanel(session, entry.creat_de);
  const editHref = `${ARTICOLE_MEMBRU_ADMIN_PATH}/${parsed}/edit`;
  const title = articolMembruListTitle(entry);

  return (
    <AdminShell toolbarStart={<AdminToolbarBack href={ARTICOLE_MEMBRU_ADMIN_PATH} />}>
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
        membriLookups={membriLookups}
        membruProfileHref={adminMembruProfilePath}
        inactiveMembruProfileHref={(name) =>
          adminMembruInactivProfilePath(normalizeParticipantKey(name))
        }
      />
    </AdminShell>
  );
}