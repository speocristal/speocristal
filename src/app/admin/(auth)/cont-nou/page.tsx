import type { Metadata } from "next";
import Link from "next/link";
import { Logo } from "@/app/_homeComponents/Logo";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/admin-ui/card";
import { getAdminSession } from "@/lib/admin/auth";
import { getMemberByEmail } from "@/lib/member/auth";
import { MEMBER_HOME_PATH } from "@/lib/member/paths";
import { redirect } from "next/navigation";
import { CompleteAccountForm } from "./CompleteAccountForm";
import { InviteAccountHelp } from "./InviteAccountHelp";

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

  return (
    <Card className="border-border/70 shadow-lg shadow-foreground/[0.04]">
      <CardHeader className="items-center pb-2 text-center">
        <Link href="/" className="mx-auto mb-3 transition-opacity hover:opacity-80">
          <Logo className="size-14" priority />
        </Link>
        <CardTitle className="text-2xl font-semibold tracking-[-.03em]">Bun venit în club</CardTitle>
        <CardDescription className="text-pretty leading-relaxed">
          Completează datele și alege o parolă pentru{" "}
          <span className="font-medium text-foreground">{session.email}</span>.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <CompleteAccountForm />
      </CardContent>
    </Card>
  );
}
