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
            <CardTitle className="text-xl">Activează contul de membru</CardTitle>
            <CardDescription>
              Conturile se creează doar prin invitație. Deschide linkul din emailul „Accept the
              invite” / „Invitație Speo Cristal” — acela te duce la parolă și date de profil.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4 text-sm text-muted-foreground">
            <p>
              Dacă ai primit doar adresa scurtă{" "}
              <span className="text-foreground">…/admin/cont-nou</span>, nu e suficient: trebuie
              linkul lung din email (sau trimis de administrator pe WhatsApp).
            </p>
            <p>
              Ai deja parolă?{" "}
              <Link href={ADMIN_LOGIN_PATH} className="text-foreground underline-offset-4 hover:underline">
                Autentificare
              </Link>
            </p>
          </CardContent>
        </Card>
      </div>
    </main>
  );
}
