import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeftIcon } from "lucide-react";
import { AdminShell } from "@/app/admin/_components/AdminShell";
import { MembruProfileRapoarteSection } from "@/app/admin/_components/MembruProfileRapoarteSection";
import { MembruProfileView } from "@/app/admin/_components/MembruProfileView";
import { getRapoarteTuraMentioningMembru } from "@/lib/rapoarte-tura-membru-mentions";
import { getPesteriClubMapForRapoarte } from "@/lib/rapoarte-tura-pesteri-club-data";
import { RAPOARTE_TURA_ADMIN_PATH } from "@/lib/rapoarte-tura";
import { PESTERI_CLUB_ADMIN_PATH } from "@/lib/pesteri-club";
import { Button } from "@/components/admin-ui/button";
import { getAdminPanelRolesByEmail } from "@/lib/admin/admin-roles-data";
import { adminPanelRoleLabel } from "@/lib/account/profile-labels";
import { requireAdmin } from "@/lib/admin/auth";
import { getMembruById } from "@/lib/member/data";
import { displayMembruName, isMembruInClubList } from "../membri-utils";

type PageParams = { params: Promise<{ id: string }> };

function parseId(raw: string) {
  return /^[0-9a-f-]{36}$/i.test(raw) ? raw : null;
}

export async function generateMetadata({ params }: PageParams): Promise<Metadata> {
  const { id } = await params;
  const parsed = parseId(id);
  const member = parsed ? await getMembruById(parsed) : null;
  const title = member ? displayMembruName(member) : "Profil membru";
  return { title: title === "—" ? "Profil membru" : title };
}

export default async function AdminMembruProfilePage({ params }: PageParams) {
  await requireAdmin();
  const { id } = await params;
  const parsed = parseId(id);
  if (!parsed) {
    notFound();
  }

  const [member, panelRolesByEmail] = await Promise.all([
    getMembruById(parsed),
    getAdminPanelRolesByEmail(),
  ]);

  if (!member || !isMembruInClubList(member.status)) {
    notFound();
  }

  const rapoarte = await getRapoarteTuraMentioningMembru(member);
  const pesteriByRaport = await getPesteriClubMapForRapoarte(rapoarte.map((r) => r.id));

  const panelRole = panelRolesByEmail[member.email.toLowerCase()];
  const panelRoleLabel = panelRole ? adminPanelRoleLabel(panelRole) : null;

  return (
    <AdminShell
      toolbarStart={
        <Button variant="outline" nativeButton={false} render={<Link href="/admin/membri" />}>
          <ArrowLeftIcon />
          Membri club
        </Button>
      }
    >
      <div className="space-y-6">
        <MembruProfileView member={member} panelRoleLabel={panelRoleLabel} />
        <MembruProfileRapoarteSection
          rapoarte={rapoarte}
          pesteriByRaport={pesteriByRaport}
          pesteriLinkBasePath={PESTERI_CLUB_ADMIN_PATH}
          detailHref={(raportId) => `${RAPOARTE_TURA_ADMIN_PATH}/${raportId}`}
        />
      </div>
    </AdminShell>
  );
}
