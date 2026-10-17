import type { Metadata } from "next";
import Link from "next/link";
import { ExternalLinkIcon } from "lucide-react";
import { AdminPageIntro } from "@/app/admin/_components/AdminPageIntro";
import { AdminShell } from "@/app/admin/_components/AdminShell";
import { Button } from "@/components/admin-ui/button";
import { requireModeratorPanel } from "@/lib/admin/auth";
import {
  PAGINA_HERO_LABELS,
  PAGINA_HERO_PUBLIC_PATHS,
  type PaginaHeroSectionSlug,
} from "@/lib/pagini-hero";
import { getPaginaHeroRow } from "@/lib/pagini-hero-data";
import { PaginaHeroForm } from "./PaginaHeroForm";

export function paginaHeroSectionMetadata(slug: PaginaHeroSectionSlug): Metadata {
  const kind = slug === "acasa" ? "Hero" : "Header";
  return { title: `${kind} · ${PAGINA_HERO_LABELS[slug]}` };
}

export async function AdminPaginaHeroPanel({ slug }: { slug: PaginaHeroSectionSlug }) {
  await requireModeratorPanel();
  const row = await getPaginaHeroRow(slug);

  return (
    <AdminShell
      section={slug}
      toolbar={
        <Button
          variant="outline"
          nativeButton={false}
          render={
            <Link href={PAGINA_HERO_PUBLIC_PATHS[slug]} target="_blank" />
          }
        >
          <ExternalLinkIcon />
          Vezi pagina
        </Button>
      }
    >
      <AdminPageIntro
        title={slug === "acasa" ? "Hero pagină principală" : "Header pagină"}
        description={
          <>
            Hero-ul public de pe{" "}
            <Link
              href={PAGINA_HERO_PUBLIC_PATHS[slug]}
              target="_blank"
              className="underline underline-offset-4"
            >
              {PAGINA_HERO_PUBLIC_PATHS[slug]}
            </Link>
            .
            {slug === "contact"
              ? " Cardurile de e-mail și locație rămân pe tab-ul Pagină."
              : slug === "acasa"
                ? " FAQ-ul și sponsorii sunt la tab-urile FAQ și Sponsori."
                : " Articolele și intrările din listă rămân la tab-ul Conținut."}
          </>
        }
      />
      <PaginaHeroForm slug={slug} row={row} />
    </AdminShell>
  );
}
