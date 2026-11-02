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
    <>
      <Card className="border-border/70 shadow-lg shadow-foreground/[0.04]">
        <CardHeader className="items-center pb-2 text-center">
          <Link href="/" className="mx-auto mb-3 transition-opacity hover:opacity-80">
            <Logo className="size-14" priority />
          </Link>
          <CardTitle className="text-2xl font-semibold tracking-[-.03em]">Autentificare</CardTitle>
          <CardDescription className="text-pretty leading-relaxed">
            Conturile de membru se activează doar prin invitație. Prima dată? Deschide linkul din
            email — nu te autentifica aici.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Suspense fallback={null}>
            <LoginAuthNotice />
          </Suspense>
          <LoginForm />
        </CardContent>
      </Card>
      <p className="mt-8 space-y-3 text-center text-sm">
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
    </>
  );
}
