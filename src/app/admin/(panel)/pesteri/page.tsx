import type { Metadata } from "next";
import Link from "next/link";
import {
  ExternalLinkIcon,
  ImagesIcon,
  MapPinIcon,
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
import { pesteraExcerpt, pesteraPublicPath } from "@/lib/pesteri";
import { getPesteriEntries } from "@/lib/pesteri-data";
import { DeletePesteraButton } from "./DeletePesteraButton";

export const metadata: Metadata = { title: "Peșteri (site)" };

export default async function AdminPesteriPage() {
  await requireModeratorPanel();
  const entries = await getPesteriEntries();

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
            {entries.length} {entries.length === 1 ? "peșteră" : "peșteri"} · afișate public pe{" "}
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
          <Table className="admin-bento-table">
            <TableHeader>
              <TableRow className="hover:bg-transparent">
                <TableHead className="h-11 px-5">Nume</TableHead>
                <TableHead className="hidden px-5 lg:table-cell">Slug</TableHead>
                <TableHead className="hidden px-5 md:table-cell">Locație</TableHead>
                <TableHead className="hidden px-5 text-right sm:table-cell">
                  <span className="sr-only">Imagini</span>
                </TableHead>
                <TableHead className="w-28 px-5 text-right">
                  <span className="sr-only">Acțiuni</span>
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {entries.map((entry) => (
                <TableRow key={entry.id} className="hover:bg-muted/30">
                  <TableCell className="max-w-xl px-5 whitespace-normal">
                    <Link
                      href={`/admin/pesteri/${entry.id}`}
                      className="font-medium hover:underline"
                    >
                      {entry.titlu}
                    </Link>
                    <p className="mt-0.5 line-clamp-1 text-muted-foreground">
                      {pesteraExcerpt(entry, 100)}
                    </p>
                  </TableCell>
                  <TableCell className="hidden px-5 lg:table-cell">
                    <Badge variant="secondary" className="rounded-full font-mono font-normal">
                      {entry.slug}
                    </Badge>
                  </TableCell>
                  <TableCell className="hidden px-5 text-muted-foreground md:table-cell">
                    {entry.locatie ? (
                      <span className="inline-flex items-center gap-1.5">
                        <MapPinIcon className="size-3.5 shrink-0" aria-hidden />
                        {entry.locatie}
                      </span>
                    ) : null}
                  </TableCell>
                  <TableCell className="hidden px-5 text-right text-muted-foreground sm:table-cell">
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
                      {entry.videouri_youtube.length > 0 ? (
                        <span
                          className="inline-flex items-center gap-1 tabular-nums"
                          title="Video YouTube"
                        >
                          <VideoIcon className="size-3.5" aria-hidden />
                          {entry.videouri_youtube.length}
                        </span>
                      ) : null}
                    </div>
                  </TableCell>
                  <TableCell className="px-5 text-right">
                    <div className="flex items-center justify-end gap-1">
                      <Button
                        variant="ghost"
                        size="icon-sm"
                        aria-label={`Vezi pe site: ${entry.titlu}`}
                        nativeButton={false}
                        render={
                          <a
                            href={pesteraPublicPath(entry)}
                            target="_blank"
                            rel="noreferrer"
                          />
                        }
                      >
                        <ExternalLinkIcon />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon-sm"
                        aria-label={`Editează ${entry.titlu}`}
                        nativeButton={false}
                        render={<Link href={`/admin/pesteri/${entry.id}`} />}
                      >
                        <PencilIcon />
                      </Button>
                      <DeletePesteraButton id={entry.id} label={entry.titlu} />
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </AdminBentoTile>
      )}
      <VersiuniSterse entitate="pestera" />
    </AdminShell>
  );
}
