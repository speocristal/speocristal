import type { Metadata } from "next";
import { AdminPageIntro } from "@/app/admin/_components/AdminPageIntro";
import { AdminShell } from "@/app/admin/_components/AdminShell";
import { getMembriDirectorClub } from "@/lib/member/data";
import { requireApprovedMember } from "@/lib/member/auth";
import { MembriDirectoryPanel } from "../../MembriDirectoryPanel";

export const metadata: Metadata = { title: "Membri club" };

export default async function MemberDirectoryPage() {
  await requireApprovedMember();
  const rows = await getMembriDirectorClub();

  return (
    <AdminShell>
      <AdminPageIntro
        title="Membri club"
        description="Membri activi și inactivi — nume, email, telefon. Suspendat = inactiv."
      />
      <MembriDirectoryPanel rows={rows} />
    </AdminShell>
  );
}
