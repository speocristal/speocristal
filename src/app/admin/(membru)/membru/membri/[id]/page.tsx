import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { ArrowLeftIcon } from "lucide-react";
import { AdminPageIntro } from "@/app/admin/_components/AdminPageIntro";
import { AdminShell } from "@/app/admin/_components/AdminShell";
import { MembruProfileView } from "@/app/admin/_components/MembruProfileView";
import { Button } from "@/components/admin-ui/button";
import { requireApprovedMember } from "@/lib/member/auth";
import { getMembriDirectorClub, getMembruById } from "@/lib/member/data";
import { MEMBER_DIRECTORY_PATH, MEMBER_PROFILE_PATH } from "@/lib/member/paths";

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
  const member = parsed ? await getMembruById(parsed) : null;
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

  const [member, directory] = await Promise.all([
    getMembruById(parsed),
    getMembriDirectorClub(),
  ]);

  const inDirectory = directory.some((row) => row.id === parsed);
  if (!member || !inDirectory || !["approved", "suspended"].includes(member.status)) {
    notFound();
  }

  const title = displayName(member.prenume, member.nume, member.email);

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
      <MembruProfileView member={member} />
    </AdminShell>
  );
}
