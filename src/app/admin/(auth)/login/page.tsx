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
              Clubul de Speologie Cristal Oradea · conturile de membru se activează doar
              prin invitație
            </CardDescription>
          </CardHeader>
          <CardContent>
            <LoginForm />
          </CardContent>
        </Card>
        <p className="mt-6 text-center">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground"
          >
            <ArrowLeftIcon className="size-3.5" />
            Înapoi la site
          </Link>
        </p>
      </div>
    </main>
  );
}
