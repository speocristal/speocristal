import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { ArrowLeftIcon } from "lucide-react";
import { AdminPageIntro } from "@/app/admin/_components/AdminPageIntro";
import { AdminShell } from "@/app/admin/_components/AdminShell";
import { MembruProfileRapoarteSection } from "@/app/admin/_components/MembruProfileRapoarteSection";
import { MembruProfileView } from "@/app/admin/_components/MembruProfileView";
import { getRapoarteTuraMentioningMembru } from "@/lib/rapoarte-tura-membru-mentions";
import { Button } from "@/components/admin-ui/button";
import { requireApprovedMember } from "@/lib/member/auth";
import { getMembruProfileForClubMember } from "@/lib/member/club-profile";
import {
  MEMBER_DIRECTORY_PATH,
  MEMBER_PROFILE_PATH,
  MEMBER_RAPOARTE_PATH,
} from "@/lib/member/paths";

type PageParams = { params: Promise<{ id: string }> };

function parseId(raw: string) {
  return /^[0-9a-f-]{36}$/i.test(raw) ? raw : null;
}

function displayName(prenume: string | null, nume: string | null, email: string) {
  if (prenume?.trim() && nume?.trim()) {
    return `${prenume.trim()} ${nume.trim()}`;
  }
  return email;
}

export async function generateMetadata({ params }: PageParams): Promise<Metadata> {
  const { id } = await params;
  const parsed = parseId(id);
  const member = parsed ? await getMembruProfileForClubMember(parsed) : null;
  if (!member) {
    return { title: "Profil membru" };
  }
  return {
    title: displayName(member.prenume, member.nume, member.email),
  };
}

export default async function MemberMembruProfilePage({ params }: PageParams) {
  const { member: self } = await requireApprovedMember();
  const { id } = await params;
  const parsed = parseId(id);
  if (!parsed) {
    notFound();
  }

  if (self.id === parsed) {
    redirect(MEMBER_PROFILE_PATH);
  }

  const member = await getMembruProfileForClubMember(parsed);
  if (!member) {
    notFound();
  }

  const title = displayName(member.prenume, member.nume, member.email);
  const rapoarte = await getRapoarteTuraMentioningMembru(member);

  return (
    <AdminShell
      toolbarStart={
        <Button
          variant="outline"
          nativeButton={false}
          render={<Link href={MEMBER_DIRECTORY_PATH} />}
        >
          <ArrowLeftIcon />
          Membri club
        </Button>
      }
    >
      <AdminPageIntro title={title} description="Profil membru club." />
      <div className="space-y-6">
        <MembruProfileView member={member} />
        <MembruProfileRapoarteSection
          rapoarte={rapoarte}
          detailHref={(raportId) => `${MEMBER_RAPOARTE_PATH}/${raportId}`}
        />
      </div>
    </AdminShell>
  );
}
