import type { Metadata } from "next";
import Link from "next/link";
import { ExternalLinkIcon, MountainIcon, PlusIcon } from "lucide-react";
import { AdminBentoTile } from "@/app/admin/_components/AdminBentoTile";
import { AdminPageIntro } from "@/app/admin/_components/AdminPageIntro";
import { AdminShell } from "@/app/admin/_components/AdminShell";
import { VersiuniSterse } from "@/app/admin/_components/versiuni/VersiuniSterse";
import { Button } from "@/components/admin-ui/button";
import { requireModeratorPanel } from "@/lib/admin/auth";
import { pesteraExcerpt, pesteraPublicPath } from "@/lib/pesteri";
import { galerieVideoCount } from "@/lib/galerie-video";
import { getPesteriEntries } from "@/lib/pesteri-data";
import { AdminPesteriSortableTable } from "./AdminPesteriSortableTable";

export const metadata: Metadata = { title: "Peșteri (site)" };

export default async function AdminPesteriPage() {
  await requireModeratorPanel();
  const entries = await getPesteriEntries();

  const publicateCount = entries.filter((e) => e.publicat).length;
  const rows = entries.map((entry) => ({
    id: entry.id,
    titlu: entry.titlu,
    excerpt: pesteraExcerpt(entry, 100),
    locatie: entry.locatie,
    publicat: entry.publicat,
    imageCount: entry.galerie.length + (entry.imagine_coperta ? 1 : 0),
    videoCount: galerieVideoCount(entry.videouri_youtube),
    publicHref: pesteraPublicPath(entry),
    adminEditHref: `/admin/pesteri/${entry.id}`,
  }));

  return (
    <AdminShell
      section="pesteri"
      toolbar={
        <Button nativeButton={false} render={<Link href="/admin/pesteri/nou" />}>
          <PlusIcon />
          Adaugă peșteră
        </Button>
      }
    >
      <AdminPageIntro
        title="Peșteri (site)"
        icon={<MountainIcon className="size-5" aria-hidden />}
        description={
          <>
            {entries.length} {entries.length === 1 ? "peșteră" : "peșteri"} · {publicateCount}{" "}
            {publicateCount === 1 ? "publicată" : "publicate"} · trage de mânerul din stânga pentru
            ordinea de pe{" "}
            <Link
              href="/pesteri"
              target="_blank"
              className="inline-flex items-center gap-1 underline underline-offset-4 hover:text-foreground"
            >
              /pesteri
              <ExternalLinkIcon className="size-3" />
            </Link>
          </>
        }
      />

      {entries.length === 0 ? (
        <AdminBentoTile className="items-center py-16 text-center text-sm text-muted-foreground">
          Nu există încă peșteri. Adaugă prima peșteră.
        </AdminBentoTile>
      ) : (
        <AdminBentoTile className="gap-0 overflow-hidden p-0 sm:p-0">
          <AdminPesteriSortableTable entries={rows} />
        </AdminBentoTile>
      )}
      <VersiuniSterse entitate="pestera" />
    </AdminShell>
  );
}
