import type { Metadata } from "next";
import Link from "next/link";
import {
  ExternalLinkIcon,
  ImagesIcon,
  PencilIcon,
  PlusIcon,
  VideoIcon,
} from "lucide-react";
import { Badge } from "@/components/admin-ui/badge";
import { Button } from "@/components/admin-ui/button";
import { Card, CardContent } from "@/components/admin-ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/admin-ui/table";
import { requireAdmin } from "@/lib/admin/auth";
import {
  noutateDataAfisata,
  noutateExcerpt,
  noutatePublicPath,
} from "@/lib/noutati";
import { getNoutatiEntries } from "@/lib/noutati-data";
import { PageHeader } from "../../_components/PageHeader";
import { DeleteNoutateButton } from "./DeleteNoutateButton";

export const metadata: Metadata = { title: "Noutăți" };

const dateFormatter = new Intl.DateTimeFormat("ro-RO", {
  day: "numeric",
  month: "short",
  year: "numeric",
});

export default async function AdminNoutatiPage() {
  await requireAdmin();
  const entries = await getNoutatiEntries();

  return (
    <>
      <PageHeader
        title="Noutăți"
        description={
          <>
            {entries.length} {entries.length === 1 ? "noutate" : "noutăți"} ·
            afișate public pe{" "}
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
      >
        <Button nativeButton={false} render={<Link href="/admin/noutati/nou" />}>
          <PlusIcon />
          Adaugă noutate
        </Button>
      </PageHeader>

      {entries.length === 0 ? (
        <Card className="border-dashed shadow-none">
          <CardContent className="py-12 text-center text-sm text-muted-foreground">
            Nu există încă noutăți. Adaugă prima noutate.
          </CardContent>
        </Card>
      ) : (
        <div className="overflow-hidden rounded-xl border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-32">Data</TableHead>
                <TableHead>Titlu</TableHead>
                <TableHead className="hidden lg:table-cell">Slug</TableHead>
                <TableHead className="hidden w-24 text-right md:table-cell">
                  <span className="sr-only">Imagini și video</span>
                </TableHead>
                <TableHead className="w-28 text-right">
                  <span className="sr-only">Acțiuni</span>
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {entries.map((entry) => (
                <TableRow key={entry.id}>
                  <TableCell className="text-muted-foreground tabular-nums">
                    {dateFormatter.format(noutateDataAfisata(entry))}
                  </TableCell>
                  <TableCell className="max-w-xl whitespace-normal">
                    <Link
                      href={`/admin/noutati/${entry.id}`}
                      className="font-medium hover:underline"
                    >
                      {entry.titlu}
                    </Link>
                    <p className="mt-0.5 line-clamp-1 text-muted-foreground">
                      {noutateExcerpt(entry, 100)}
                    </p>
                  </TableCell>
                  <TableCell className="hidden lg:table-cell">
                    <Badge variant="outline" className="font-mono font-normal">
                      {entry.slug}
                    </Badge>
                  </TableCell>
                  <TableCell className="hidden text-right text-muted-foreground md:table-cell">
                    <div className="inline-flex items-center justify-end gap-3">
                      {entry.galerie.length > 0 || entry.imagine_coperta ? (
                        <span
                          className="inline-flex items-center gap-1 tabular-nums"
                          title="Imagini (copertă + galerie)"
                        >
                          <ImagesIcon className="size-3.5" aria-hidden />
                          <span className="sr-only">Imagini: </span>
                          {entry.galerie.length + (entry.imagine_coperta ? 1 : 0)}
                        </span>
                      ) : null}
                      {entry.videouri_youtube.length > 0 ? (
                        <span
                          className="inline-flex items-center gap-1 tabular-nums"
                          title="Video YouTube"
                        >
                          <VideoIcon className="size-3.5" aria-hidden />
                          <span className="sr-only">Video: </span>
                          {entry.videouri_youtube.length}
                        </span>
                      ) : null}
                    </div>
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex items-center justify-end gap-1">
                      <Button
                        variant="ghost"
                        size="icon-sm"
                        aria-label={`Vezi pe site: ${entry.titlu}`}
                        nativeButton={false}
                        render={
                          <a
                            href={noutatePublicPath(entry)}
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
                        render={<Link href={`/admin/noutati/${entry.id}`} />}
                      >
                        <PencilIcon />
                      </Button>
                      <DeleteNoutateButton id={entry.id} label={entry.titlu} />
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}
    </>
  );
}
