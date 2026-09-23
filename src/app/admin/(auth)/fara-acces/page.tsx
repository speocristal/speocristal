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
import { logout } from "../../actions";

export const metadata: Metadata = {
  title: "Fără acces · Administrare",
};

export default async function NoAccessPage() {
  const session = await getAdminSession();

  if (!session) {
    redirect(ADMIN_LOGIN_PATH);
  }

  if (session.isAdmin) {
    redirect("/admin");
  }

  return (
    <main className="flex min-h-svh items-center justify-center px-4 py-16">
      <Card className="w-full max-w-md">
        <CardHeader className="items-center text-center">
          <span className="mb-2 inline-flex size-10 items-center justify-center rounded-md bg-muted">
            <ShieldOffIcon className="size-5" />
          </span>
          <CardTitle>Contul nu are drepturi de administrare</CardTitle>
          <CardDescription>
            Ești autentificat, dar emailul nu este în lista de administratori.
          </CardDescription>
        </CardHeader>
        <CardContent className="text-center text-sm">
          <code className="rounded bg-muted px-1.5 py-0.5">{session.email}</code>
          <p className="mt-3 text-muted-foreground">
            Cere unui administrator să te adauge, apoi reautentifică-te.
          </p>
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
