import type { Metadata } from "next";
import Link from "next/link";
import { ExternalLinkIcon } from "lucide-react";
import { AdminPageIntro } from "@/app/admin/_components/AdminPageIntro";
import { AdminShell } from "@/app/admin/_components/AdminShell";
import { requireModeratorPanel } from "@/lib/admin/auth";
import { getHomeAdminContent } from "@/lib/home-data";
import { HomeSponsorsForm } from "../HomeSponsorsForm";

export const metadata: Metadata = { title: "Sponsori · Acasă" };

export default async function AdminAcasaSponsoriPage() {
  await requireModeratorPanel();
  const { sponsori } = await getHomeAdminContent();

  return (
    <AdminShell section="acasa">
      <AdminPageIntro
        title="Sponsori"
        description={
          <>
            Grila de parteneri de pe{" "}
            <Link
              href="/#sponsori"
              target="_blank"
              className="inline-flex items-center gap-1 underline underline-offset-4 hover:text-foreground"
            >
              pagina principală
              <ExternalLinkIcon className="size-3" />
            </Link>
            . Linkul și logo-ul sunt opționale; fără logo se afișează numele. Ordinea din admin
            este ordinea din carusel — tragi de ⋮⋮ lângă fiecare rând.
          </>
        }
      />
      <HomeSponsorsForm sponsori={sponsori} />
    </AdminShell>
  );
}
