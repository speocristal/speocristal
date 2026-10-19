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
    <main className="flex min-h-svh items-center justify-center px-4 py-16">
      <div className="w-full max-w-md">
        <Card>
          <CardHeader className="items-center text-center">
            <Link
              href="/"
              className="mx-auto mb-2 transition-opacity hover:opacity-80"
            >
              <Logo className="size-14" priority />
            </Link>
            <CardTitle className="text-xl">Bun venit în club</CardTitle>
            <CardDescription>
              Completează datele și alege o parolă pentru{" "}
              <span className="text-foreground">{session.email}</span>.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <CompleteAccountForm />
          </CardContent>
        </Card>
      </div>
    </main>
  );
}
