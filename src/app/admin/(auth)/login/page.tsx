import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeftIcon } from "lucide-react";
import { Logo } from "@/app/_homeComponents/Logo";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/admin-ui/card";
import { Suspense } from "react";
import { MEMBER_SETUP_PATH } from "@/lib/member/paths";
import { LoginAuthNotice } from "./LoginAuthNotice";
import { LoginForm } from "./LoginForm";

export const metadata: Metadata = {
  title: "Autentificare · Administrare",
};

export default function AdminLoginPage() {
  return (
    <main className="flex min-h-svh items-center justify-center px-4 py-16">
      <div className="w-full max-w-sm">
        <Card>
          <CardHeader className="items-center text-center">
            <Link
              href="/"
              className="mx-auto mb-2 transition-opacity hover:opacity-80"
            >
              <Logo className="size-14" priority />
            </Link>
            <CardTitle className="text-xl">Autentificare</CardTitle>
            <CardDescription>
              Clubul de Speologie Cristal Oradea · conturile de membru se activează doar prin
              invitație. Prima dată? Deschide linkul din emailul de invitație — nu te autentifica
              aici.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Suspense fallback={null}>
              <LoginAuthNotice />
            </Suspense>
            <LoginForm />
          </CardContent>
        </Card>
        <p className="mt-6 space-y-3 text-center text-sm">
          <Link
            href={MEMBER_SETUP_PATH}
            className="block text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
          >
            Ai primit invitație? Deschide linkul din email
          </Link>
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-muted-foreground hover:text-foreground"
          >
            <ArrowLeftIcon className="size-3.5" />
            Înapoi la site
          </Link>
        </p>
      </div>
    </main>
  );
}
