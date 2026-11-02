import Link from "next/link";
import { Logo } from "@/app/_homeComponents/Logo";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/admin-ui/card";
import { CompleteAccountForm } from "./CompleteAccountForm";

export function MemberSetupWelcomeCard({ email }: { email: string }) {
  return (
    <Card className="border-0 shadow-none ring-0">
      <CardHeader className="items-center pb-2 text-center">
        <Link href="/" className="mx-auto mb-3 transition-opacity hover:opacity-80">
          <Logo className="size-14" priority />
        </Link>
        <CardTitle className="text-2xl font-semibold tracking-[-.03em]">Bun venit în club</CardTitle>
        <CardDescription className="text-pretty leading-relaxed">
          Completează datele și alege o parolă pentru{" "}
          <span className="font-medium text-foreground">{email}</span>.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <CompleteAccountForm />
      </CardContent>
    </Card>
  );
}
