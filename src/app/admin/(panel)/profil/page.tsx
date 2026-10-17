import type { Metadata } from "next";
import { AdminPageIntro } from "@/app/admin/_components/AdminPageIntro";
import { AdminShell } from "@/app/admin/_components/AdminShell";
import { UserProfilePanel } from "@/app/admin/_components/UserProfilePanel";
import { requireAdmin } from "@/lib/admin/auth";
import { getCurrentMemberProfile } from "@/lib/member/auth";

export const metadata: Metadata = { title: "Contul meu" };

export default async function AdminProfilePage() {
  const session = await requireAdmin();
  const member = await getCurrentMemberProfile();

  return (
    <AdminShell>
      <AdminPageIntro
        title="Contul meu"
        description="Email, rol și datele tale în club."
      />
      <UserProfilePanel session={session} member={member} />
    </AdminShell>
  );
}
