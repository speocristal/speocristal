import type { Metadata } from "next";
import { AdminPageIntro } from "@/app/admin/_components/AdminPageIntro";
import { AdminShell } from "@/app/admin/_components/AdminShell";
import { UserProfilePanel } from "@/app/admin/_components/UserProfilePanel";
import { getCurrentMemberProfile, requireApprovedMember } from "@/lib/member/auth";

export const metadata: Metadata = { title: "Contul meu" };

export default async function MemberProfilePage() {
  const { session } = await requireApprovedMember();
  const member = (await getCurrentMemberProfile()) ?? null;

  return (
    <AdminShell>
      <AdminPageIntro
        title="Contul meu"
        description="Datele tale de contact și parola de autentificare."
      />
      <UserProfilePanel session={session} member={member} />
    </AdminShell>
  );
}
