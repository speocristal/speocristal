import type { Metadata } from "next";
import Link from "next/link";
import { ExternalLinkIcon, LayoutTemplateIcon } from "lucide-react";
import { AdminBentoTile } from "@/app/admin/_components/AdminBentoTile";
import { AdminPageIntro } from "@/app/admin/_components/AdminPageIntro";
import { AdminShell } from "@/app/admin/_components/AdminShell";
import { Button } from "@/components/admin-ui/button";
import { requireAdmin } from "@/lib/admin/auth";
import { mergePaginaHero } from "@/lib/pagini-hero";
import { getPaginaHeroRow } from "@/lib/pagini-hero-data";

export const metadata: Metadata = { title: "Contact" };

export default async function AdminContactPage() {
  await requireAdmin();
  const row = await getPaginaHeroRow("contact");
  const preview = mergePaginaHero("contact", row);

  return (
    <AdminShell section="contact">
      <AdminPageIntro
        title="Contact"
        description={
          <>
            Pagina publică{" "}
            <Link
              href="/contact"
              target="_blank"
              className="inline-flex items-center gap-1 underline underline-offset-4 hover:text-foreground"
            >
              /contact
              <ExternalLinkIcon className="size-3" />
            </Link>
            . Hero-ul se editează din tab-ul Header pagină; cardurile de e-mail și locație sunt încă fixe în cod.
          </>
        }
      />

      <AdminBentoTile className="gap-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
              Header actual
            </p>
            <p className="mt-2 text-2xl font-semibold tracking-tight">{preview.titlu}{preview.titlu_sufix}</p>
            <p className="mt-2 max-w-xl text-sm text-muted-foreground">{preview.descriere}</p>
          </div>
          <Button
            nativeButton={false}
            render={<Link href="/admin/contact/header" />}
          >
            <LayoutTemplateIcon />
            Editează header-ul
          </Button>
        </div>
      </AdminBentoTile>
    </AdminShell>
  );
}
