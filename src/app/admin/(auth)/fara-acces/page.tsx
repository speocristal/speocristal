import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { ShieldOffIcon } from "lucide-react";
import { Button } from "@/components/admin-ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/admin-ui/card";
import { ADMIN_LOGIN_PATH, getAdminSession } from "@/lib/admin/auth";
import {
  getMemberByEmail,
  MEMBER_HOME_PATH,
  MEMBER_SETUP_PATH,
} from "@/lib/member/auth";
import { logout } from "../../actions";

export const metadata: Metadata = {
  title: "Fără acces",
};

export default async function NoAccessPage() {
  const session = await getAdminSession();

  if (!session) {
    redirect(ADMIN_LOGIN_PATH);
  }

  if (session.isAdmin) {
    redirect("/admin");
  }

  const member = await getMemberByEmail(session.email);

  if (member?.status === "approved") {
    redirect(MEMBER_HOME_PATH);
  }

  if (member?.status === "invited") {
    redirect(MEMBER_SETUP_PATH);
  }

  const title =
    member?.status === "rejected"
      ? "Acces revocat"
      : member?.status === "suspended"
        ? "Cont suspendat"
        : "Contul nu are acces";

  const description =
    member?.status === "rejected"
      ? "Accesul tău la spațiul membrilor a fost revocat. Contactează un administrator al clubului."
      : member?.status === "suspended"
        ? "Accesul tău a fost suspendat. Contactează un administrator al clubului."
        : "Ești autentificat, dar nu ai un profil de membru activ. Conturile se creează doar prin invitație de la un administrator.";

  return (
    <main className="flex min-h-svh items-center justify-center px-4 py-16">
      <Card className="w-full max-w-md">
        <CardHeader className="items-center text-center">
          <span className="mb-2 inline-flex size-10 items-center justify-center rounded-md bg-muted">
            <ShieldOffIcon className="size-5" />
          </span>
          <CardTitle>{title}</CardTitle>
          <CardDescription>{description}</CardDescription>
        </CardHeader>
        <CardContent className="text-center text-sm">
          <code className="rounded bg-muted px-1.5 py-0.5">{session.email}</code>
        </CardContent>
        <CardFooter className="justify-center">
          <form action={logout}>
            <Button type="submit" variant="outline">
              Deconectare
            </Button>
          </form>
        </CardFooter>
      </Card>
    </main>
  );
}
