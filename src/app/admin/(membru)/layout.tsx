import type { Metadata } from "next";
import Link from "next/link";
import { Logo } from "@/app/_homeComponents/Logo";
import { Button } from "@/components/admin-ui/button";
import { requireApprovedMember } from "@/lib/member/auth";
import { AdminThemeProvider } from "../_components/AdminThemeProvider";
import { ThemeToggle } from "../_components/ThemeToggle";
import { logout } from "../actions";

export const metadata: Metadata = {
  title: { default: "Spațiul membrilor", template: "%s · Membri" },
  robots: { index: false, follow: false },
};

export default async function MemberShellLayout({
  children,
}: LayoutProps<"/admin">) {
  const { session } = await requireApprovedMember();

  return (
    <AdminThemeProvider>
      <div className="relative min-h-svh bg-background font-sans text-foreground">
        <header className="flex items-center justify-between border-b border-border px-4 py-3 sm:px-6">
          <Link href="/admin/membru" className="flex items-center gap-3">
            <Logo className="size-9" />
            <div className="leading-tight">
              <p className="text-sm font-medium">Speo Cristal</p>
              <p className="text-xs text-muted-foreground">Spațiul membrilor</p>
            </div>
          </Link>
          <div className="flex items-center gap-2">
            <ThemeToggle />
            <form action={logout}>
              <Button type="submit" variant="outline" size="sm">
                Deconectare
              </Button>
            </form>
          </div>
        </header>
        <main className="mx-auto w-full max-w-3xl px-4 py-10 sm:px-6">{children}</main>
        <p className="pb-8 text-center text-xs text-muted-foreground">{session.email}</p>
      </div>
    </AdminThemeProvider>
  );
}
