import Link from "next/link";
import { Logo } from "@/app/_homeComponents/Logo";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/admin-ui/card";
import { ADMIN_LOGIN_PATH } from "@/lib/admin/auth";

/** Vizitator fără sesiune — de obicei au deschis /admin/cont-nou în loc de linkul din email. */
export function InviteAccountHelp() {
  return (
    <Card className="border-border/70 shadow-lg shadow-foreground/[0.04]">
      <CardHeader className="items-center pb-2 text-center">
        <Link href="/" className="mx-auto mb-3 transition-opacity hover:opacity-80">
          <Logo className="size-14" priority />
        </Link>
        <CardTitle className="text-2xl font-semibold tracking-[-.03em]">
          Activează contul de membru
        </CardTitle>
        <CardDescription className="text-pretty leading-relaxed">
          Conturile se creează doar prin invitație. Deschide linkul din emailul „Accept the invite”
          / „Invitație Speo Cristal” — acela te duce la parolă și date de profil.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4 text-sm leading-relaxed text-muted-foreground">
        <p>
          Dacă ai primit doar adresa scurtă{" "}
          <span className="text-foreground">…/admin/cont-nou</span>, nu e suficient: trebuie linkul
          lung din email (sau trimis de administrator pe WhatsApp).
        </p>
        <p>
          Ai deja parolă?{" "}
          <Link href={ADMIN_LOGIN_PATH} className="font-medium text-foreground underline-offset-4 hover:underline">
            Autentificare
          </Link>
        </p>
      </CardContent>
    </Card>
  );
}
