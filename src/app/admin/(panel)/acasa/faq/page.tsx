import type { Metadata } from "next";
import Link from "next/link";
import { ExternalLinkIcon } from "lucide-react";
import { AdminPageIntro } from "@/app/admin/_components/AdminPageIntro";
import { AdminShell } from "@/app/admin/_components/AdminShell";
import { requireModeratorPanel } from "@/lib/admin/auth";
import { getHomeAdminContent } from "@/lib/home-data";
import { HomeFaqForm } from "../HomeFaqForm";

export const metadata: Metadata = { title: "FAQ · Acasă" };

export default async function AdminAcasaFaqPage() {
  await requireModeratorPanel();
  const { faq } = await getHomeAdminContent();

  return (
    <AdminShell section="acasa">
      <AdminPageIntro
        title="Întrebări frecvente"
        description={
          <>
            Secțiunea „Ai întrebări?” de pe{" "}
            <Link
              href="/#intrebari"
              target="_blank"
              className="inline-flex items-center gap-1 underline underline-offset-4 hover:text-foreground"
            >
              pagina principală
              <ExternalLinkIcon className="size-3" />
            </Link>
            .
          </>
        }
      />
      <HomeFaqForm faq={faq} />
    </AdminShell>
  );
}
