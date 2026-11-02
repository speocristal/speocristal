import type { Metadata } from "next";
import { getAdminSession } from "@/lib/admin/auth";
import { getMemberByEmail } from "@/lib/member/auth";
import { MEMBER_HOME_PATH } from "@/lib/member/paths";
import { redirect } from "next/navigation";
import { InviteAccountHelp } from "./InviteAccountHelp";
import { MemberSetupWelcomeCard } from "./MemberSetupWelcomeCard";

export const metadata: Metadata = {
  title: "Activează contul · Membri",
};

export default async function CompleteMemberAccountPage() {
  const session = await getAdminSession();
  if (!session) {
    return <InviteAccountHelp />;
  }

  if (session.isAdmin) {
    redirect("/admin");
  }

  const member = await getMemberByEmail(session.email);
  if (!member) {
    redirect("/admin/fara-acces");
  }
  if (member.status === "approved") {
    redirect(MEMBER_HOME_PATH);
  }
  if (member.status !== "invited") {
    redirect("/admin/fara-acces");
  }

  return <MemberSetupWelcomeCard email={session.email} />;
}
