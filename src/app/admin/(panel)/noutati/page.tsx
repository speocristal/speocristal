import type { Metadata } from "next";
import Link from "next/link";
import {
  ExternalLinkIcon,
  ImagesIcon,
  MountainIcon,
  PencilIcon,
  PlusIcon,
  VideoIcon,
} from "lucide-react";
import { AdminBentoTile } from "@/app/admin/_components/AdminBentoTile";
import { AdminPageIntro } from "@/app/admin/_components/AdminPageIntro";
import { AdminShell } from "@/app/admin/_components/AdminShell";
import { VersiuniSterse } from "@/app/admin/_components/versiuni/VersiuniSterse";
import { Badge } from "@/components/admin-ui/badge";
import { Button } from "@/components/admin-ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/admin-ui/table";
import { requireModeratorPanel } from "@/lib/admin/auth";
import { galerieVideoCount } from "@/lib/galerie-video";
import {
  type NoutateEntry,
  noutateCategorieLabel,
  noutateDataAfisata,
  noutateExcerpt,
  noutatePublicPath,
} from "@/lib/noutati";
import { getPesteraCountsForNoutati } from "@/lib/noutati-pesteri-data";
import { getNoutatiEntriesAdmin } from "@/lib/noutati-data";
import { DeleteNoutateButton } from "./DeleteNoutateButton";
import { NoutateListThumbnail } from "./NoutateListThumbnail";
import { NoutatePublicatToggle } from "./NoutatePublicatToggle";

export const metadata: Metadata = { title: "Noutăți" };

const dateFormatter = new Intl.DateTimeFormat("ro-RO", {
  day: "numeric",
  month: "short",
  year: "numeric",
});

const mobileInlineLabelClassName = "font-medium text-muted-foreground";

function NoutateRowActions({
  entry,
  editHref,
}: {
  entry: Pick<NoutateEntry, "id" | "titlu" | "slug" | "publicat">;
  editHref: string;
}) {
  return (
    <div className="flex shrink-0 items-center justify-end gap-1">
      {entry.publicat ? (
        <Button
          variant="ghost"
          size="icon-sm"
          aria-label={`Vezi pe site: ${entry.titlu}`}
          nativeButton={false}
          render={
            <a href={noutatePublicPath(entry)} target="_blank" rel="noreferrer" />
          }
        >
          <ExternalLinkIcon />
        </Button>
      ) : null}
      <Button
        variant="ghost"
        size="icon-sm"
        aria-label={`Editează ${entry.titlu}`}
        nativeButton={false}
        render={<Link href={editHref} />}
      >
        <PencilIcon />
      </Button>
      <DeleteNoutateButton id={entry.id} label={entry.titlu} />
    </div>
  );
}

export default async function AdminNoutatiPage() {
  await requireModeratorPanel();
  const entries = await getNoutatiEntriesAdmin();
  const pesteraCounts = await getPesteraCountsForNoutati(entries.map((e) => e.id));
  const publicateCount = entries.filter((e) => e.publicat).length;

  return (
    <AdminShell
      section="noutati"
      toolbar={
        <Button nativeButton={false} render={<Link href="/admin/noutati/nou" />}>
          <PlusIcon />
          Adaugă noutate
        </Button>
      }
    >
      <AdminPageIntro
        title="Noutăți"
        description={
          <>
            {entries.length} {entries.length === 1 ? "noutate" : "noutăți"} · {publicateCount}{" "}
            {publicateCount === 1 ? "publicată" : "publicate"} pe{" "}
            <Link
              href="/noutati"
              target="_blank"
              className="inline-flex items-center gap-1 underline underline-offset-4 hover:text-foreground"
            >
              /noutati
              <ExternalLinkIcon className="size-3" />
            </Link>
          </>
        }
      />

      {entries.length === 0 ? (
        <AdminBentoTile className="items-center py-16 text-center text-sm text-muted-foreground">
          Nu există încă noutăți. Adaugă prima noutate.
        </AdminBentoTile>
      ) : (
        <AdminBentoTile className="rapoarte-list-surface gap-0 overflow-hidden p-0 sm:p-0">
          <ul className="divide-y divide-border/60 md:hidden">
            {entries.map((entry) => {
              const editHref = `/admin/noutati/${entry.id}`;
              const dataAfisata = noutateDataAfisata(entry);
              return (
                <li key={entry.id} className="rapoarte-mobile-row px-4 py-3 sm:px-5 sm:py-4">
                  <div className="flex items-start gap-3">
                    <Link
                      href={editHref}
                      className="shrink-0 rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      <NoutateListThumbnail entry={entry} className="rounded-md" />
                    </Link>
                    <div className="relative min-w-0 flex-1">
                      <Link
                        href={editHref}
                        className="block pr-9 text-base font-medium leading-snug hover:underline"
                      >
                        {entry.titlu}
                      </Link>
                      <div className="absolute top-0 right-0">
                        <NoutateRowActions entry={entry} editHref={editHref} />
                      </div>
                    </div>
                  </div>
                  <div className="mt-1.5 space-y-0.5 text-sm">
                    <p className="text-muted-foreground">
                      <span className={mobileInlineLabelClassName}>Data: </span>
                      <time
                        dateTime={dataAfisata.toISOString()}
                        className="tabular-nums text-foreground"
                      >
                        {dateFormatter.format(dataAfisata)}
                      </time>
                    </p>
                    <p className="min-w-0 text-muted-foreground">
                      <span className={mobileInlineLabelClassName}>Categorie: </span>
                      <span className="text-foreground">{noutateCategorieLabel(entry)}</span>
                    </p>
                    <p className="pt-1">
                      <NoutatePublicatToggle
                        id={entry.id}
                        titlu={entry.titlu}
                        publicat={entry.publicat}
                        compact
                      />
                    </p>
                  </div>
                </li>
              );
            })}
          </ul>

          <Table className="admin-bento-table noutati-list-table rapoarte-table hidden w-full md:table">
            <colgroup>
              <col />
              <col />
              <col />
              <col />
              <col />
              <col />
            </colgroup>
            <TableHeader>
              <TableRow className="hover:bg-transparent">
                <TableHead className="h-11 px-5">Titlu</TableHead>
                <TableHead className="px-2 text-[0.6875rem]">Data</TableHead>
                <TableHead className="hidden px-3 md:table-cell">Categorie</TableHead>
                <TableHead className="hidden px-2 text-center lg:table-cell">Publicat</TableHead>
                <TableHead className="hidden px-2 text-right md:table-cell">
                  <span className="sr-only">Imagini, video și peșteri</span>
                </TableHead>
                <TableHead className="px-2 text-right">
                  <span className="sr-only">Acțiuni</span>
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {entries.map((entry) => {
                const editHref = `/admin/noutati/${entry.id}`;
                return (
                <TableRow key={entry.id} className="group">
                  <TableCell className="px-5 py-4 whitespace-normal">
                    <div className="flex items-start gap-3">
                      <Link
                        href={editHref}
                        aria-label={`Deschide ${entry.titlu}`}
                        className="shrink-0 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                      >
                        <NoutateListThumbnail entry={entry} className="rounded-lg" />
                      </Link>
                      <div className="min-w-0 flex-1">
                        <Link
                          href={editHref}
                          className="line-clamp-2 font-semibold leading-relaxed text-foreground hover:text-primary hover:underline underline-offset-4"
                        >
                          {entry.titlu}
                        </Link>
                        <p className="mt-1 line-clamp-3 text-sm leading-relaxed text-muted-foreground">
                          {noutateExcerpt(entry, 220)}
                        </p>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell className="px-2 py-4 align-top text-[0.6875rem] leading-snug tabular-nums text-muted-foreground">
                    <time dateTime={noutateDataAfisata(entry).toISOString()}>
                      {dateFormatter.format(noutateDataAfisata(entry))}
                    </time>
                  </TableCell>
                  <TableCell className="hidden px-3 py-4 md:table-cell">
                    <Badge variant="outline" className="rounded-full font-normal">
                      {noutateCategorieLabel(entry)}
                    </Badge>
                  </TableCell>
                  <TableCell className="hidden px-2 py-4 text-center lg:table-cell">
                    <div className="flex justify-center">
                      <NoutatePublicatToggle
                        id={entry.id}
                        titlu={entry.titlu}
                        publicat={entry.publicat}
                      />
                    </div>
                  </TableCell>
                  <TableCell className="hidden px-2 py-4 text-right text-muted-foreground md:table-cell">
                    <div className="inline-flex items-center justify-end gap-3">
                      {entry.galerie.length > 0 || entry.imagine_coperta ? (
                        <span
                          className="inline-flex items-center gap-1 tabular-nums"
                          title="Imagini (copertă + galerie)"
                        >
                          <ImagesIcon className="size-3.5" aria-hidden />
                          {entry.galerie.length + (entry.imagine_coperta ? 1 : 0)}
                        </span>
                      ) : null}
                      {galerieVideoCount(entry.videouri_youtube) > 0 ? (
                        <span
                          className="inline-flex items-center gap-1 tabular-nums"
                          title="Video YouTube"
                        >
                          <VideoIcon className="size-3.5" aria-hidden />
                          {galerieVideoCount(entry.videouri_youtube)}
                        </span>
                      ) : null}
                      {(pesteraCounts.get(entry.id) ?? 0) > 0 ? (
                        <span
                          className="inline-flex items-center gap-1 tabular-nums"
                          title="Peșteri menționate"
                        >
                          <MountainIcon className="size-3.5" aria-hidden />
                          {pesteraCounts.get(entry.id)}
                        </span>
                      ) : null}
                    </div>
                  </TableCell>
                  <TableCell className="px-2 py-4 text-right">
                    <NoutateRowActions entry={entry} editHref={editHref} />
                  </TableCell>
                </TableRow>
              );
              })}
            </TableBody>
          </Table>
        </AdminBentoTile>
      )}
      <VersiuniSterse entitate="noutate" />
    </AdminShell>
  );
}
