import type { Metadata } from "next";
import { redirect } from "next/navigation";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/admin-ui/card";
import { ADMIN_LOGIN_PATH, getAdminSession } from "@/lib/admin/auth";
import { UpdatePasswordForm } from "./UpdatePasswordForm";

export const metadata: Metadata = {
  title: "Parolă nouă",
};

export default async function NewPasswordPage() {
  const session = await getAdminSession();

  if (!session) {
    redirect(ADMIN_LOGIN_PATH);
  }

  return (
    <Card className="border-border/70 shadow-lg shadow-foreground/[0.04]">
      <CardHeader className="text-center">
        <CardTitle className="text-2xl font-semibold tracking-[-.03em]">Parolă nouă</CardTitle>
        <CardDescription className="leading-relaxed">Alege o parolă nouă pentru contul tău.</CardDescription>
      </CardHeader>
      <CardContent>
        <UpdatePasswordForm />
      </CardContent>
    </Card>
  );
}
