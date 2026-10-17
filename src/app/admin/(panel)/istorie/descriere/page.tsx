import type { Metadata } from "next";
import Link from "next/link";
import { ExternalLinkIcon } from "lucide-react";
import { AdminPageIntro } from "@/app/admin/_components/AdminPageIntro";
import { AdminShell } from "@/app/admin/_components/AdminShell";
import { requireModeratorPanel } from "@/lib/admin/auth";
import { ISTORIE_PAGE_TITLE } from "@/lib/istorie";
import { getIstorieIntroSection } from "@/lib/istorie-data";
import { IstorieIntroForm } from "./IstorieIntroForm";

export const metadata: Metadata = { title: `Descriere · ${ISTORIE_PAGE_TITLE}` };

export default async function AdminIstorieDescrierePage() {
  await requireModeratorPanel();
  const intro = await getIstorieIntroSection();

  return (
    <AdminShell section="istorie">
      <AdminPageIntro
        title="Descriere pagină"
        description={
          <>
            Secțiune introductivă pe{" "}
            <Link
              href="/istorie"
              target="_blank"
              className="inline-flex items-center gap-1 underline underline-offset-4 hover:text-foreground"
            >
              /istorie
              <ExternalLinkIcon className="size-3" />
            </Link>
            , înainte de cronologie.
          </>
        }
      />
      <IstorieIntroForm intro={intro} />
    </AdminShell>
  );
}
