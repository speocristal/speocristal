import type { Metadata } from "next";
import { AdminPageIntro } from "@/app/admin/_components/AdminPageIntro";
import { AdminShell } from "@/app/admin/_components/AdminShell";
import { AdminToolbarBack } from "@/app/admin/_components/AdminToolbarBack";
import { requireApprovedMember } from "@/lib/member/auth";
import { MEMBER_DISCUTII_PATH } from "@/lib/member/paths";
import { DiscutieTemaForm } from "../DiscutieTemaForm";

export const metadata: Metadata = { title: "Temă nouă" };

export default async function MemberDiscutieNouPage() {
  await requireApprovedMember();

  return (
    <AdminShell toolbarStart={<AdminToolbarBack href={MEMBER_DISCUTII_PATH} />}>
      <AdminPageIntro
        title="Temă nouă"
        description="Deschide o discuție — ceilalți membri pot răspunde în fir."
      />
      <DiscutieTemaForm cancelHref={MEMBER_DISCUTII_PATH} />
    </AdminShell>
  );
}