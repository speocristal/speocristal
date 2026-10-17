import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { ArrowLeftIcon } from "lucide-react";
import { AdminPageIntro } from "@/app/admin/_components/AdminPageIntro";
import { AdminShell } from "@/app/admin/_components/AdminShell";
import { MembruProfileRapoarteSection } from "@/app/admin/_components/MembruProfileRapoarteSection";
import { MembruProfileView } from "@/app/admin/_components/MembruProfileView";
import { getRapoarteTuraMentioningMembru } from "@/lib/rapoarte-tura-membru-mentions";
import { RAPOARTE_TURA_ADMIN_PATH } from "@/lib/rapoarte-tura";
import { Button } from "@/components/admin-ui/button";
import { getAdminPanelRolesByEmail } from "@/lib/admin/admin-roles-data";
import { adminPanelRoleLabel } from "@/lib/account/profile-labels";
import { requireAdmin } from "@/lib/admin/auth";
import { getMembruById } from "@/lib/member/data";
import { ADMIN_PROFILE_PATH } from "@/lib/member/paths";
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
  const session = await requireAdmin();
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

  if (member.email.toLowerCase() === session.email.toLowerCase()) {
    redirect(ADMIN_PROFILE_PATH);
  }

  const panelRole = panelRolesByEmail[member.email.toLowerCase()];
  const panelRoleLabel = panelRole ? adminPanelRoleLabel(panelRole) : null;
  const name = displayMembruName(member);

  return (
    <AdminShell
      toolbarStart={
        <Button variant="outline" nativeButton={false} render={<Link href="/admin/membri" />}>
          <ArrowLeftIcon />
          Membri club
        </Button>
      }
    >
      <AdminPageIntro title={name === "—" ? member.email : name} description="Profil membru club." />
      <div className="mt-2 space-y-6">
        <MembruProfileView member={member} panelRoleLabel={panelRoleLabel} />
        <MembruProfileRapoarteSection
          rapoarte={rapoarte}
          detailHref={(raportId) => `${RAPOARTE_TURA_ADMIN_PATH}/${raportId}`}
        />
      </div>
    </AdminShell>
  );
}
