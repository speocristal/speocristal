import type { Metadata } from "next";
import Link from "next/link";
import { ExternalLinkIcon, ImagesIcon, PencilIcon, PlusIcon } from "lucide-react";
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
import { formatAn } from "@/lib/istorie";
import { stripHtml } from "@/lib/noutati";
import { getIstorieEntries } from "@/lib/istorie-data";
import { PageHeader } from "../../_components/PageHeader";
import { DeleteIstorieButton } from "./DeleteIstorieButton";

export const metadata: Metadata = { title: "Istorie" };

const dateFormatter = new Intl.DateTimeFormat("ro-RO", {
  day: "numeric",
  month: "short",
  year: "numeric",
});

function excerpt(text: string, max = 140) {
  const flat = stripHtml(text).replace(/\s+/g, " ").trim();
  return flat.length > max ? `${flat.slice(0, max).trimEnd()}…` : flat;
}

export default async function AdminIstoriePage() {
  await requireAdmin();
  const entries = await getIstorieEntries();

  return (
    <>
      <PageHeader
        title="Istorie"
        description={
          <>
            {entries.length} {entries.length === 1 ? "intrare" : "intrări"} ·
            afișate public pe{" "}
            <Link
              href="/istorie"
              target="_blank"
              className="inline-flex items-center gap-1 underline underline-offset-4 hover:text-foreground"
            >
              /istorie
              <ExternalLinkIcon className="size-3" />
            </Link>
          </>
        }
      >
        <Button nativeButton={false} render={<Link href="/admin/istorie/nou" />}>
          <PlusIcon />
          Adaugă an
        </Button>
      </PageHeader>

      {entries.length === 0 ? (
        <Card className="border-dashed shadow-none">
          <CardContent className="py-12 text-center text-sm text-muted-foreground">
            Nu există încă intrări. Adaugă primul an.
          </CardContent>
        </Card>
      ) : (
        <div className="overflow-hidden rounded-xl border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-32">Perioadă</TableHead>
                <TableHead>Descriere</TableHead>
                <TableHead className="hidden w-16 text-right md:table-cell">
                  <span className="sr-only">Imagini</span>
                </TableHead>
                <TableHead className="hidden w-36 lg:table-cell">
                  Actualizat
                </TableHead>
                <TableHead className="w-24 text-right">
                  <span className="sr-only">Acțiuni</span>
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {entries.map((entry) => {
                const label = formatAn(entry.an, entry.an_sfarsit);

                return (
                  <TableRow key={entry.id}>
                    <TableCell className="font-medium">
                      <Link
                        href={`/admin/istorie/${entry.id}`}
                        className="hover:underline"
                      >
                        <Badge variant="outline" className="tabular-nums">
                          {label}
                        </Badge>
                      </Link>
                    </TableCell>
                    <TableCell className="max-w-xl whitespace-normal text-muted-foreground">
                      {excerpt(entry.descriere)}
                    </TableCell>
                    <TableCell className="hidden text-right text-muted-foreground md:table-cell">
                      {entry.galerie.length > 0 ? (
                        <span
                          className="inline-flex items-center gap-1 tabular-nums"
                          title="Imagini în galerie"
                        >
                          <ImagesIcon className="size-3.5" aria-hidden />
                          <span className="sr-only">Imagini: </span>
                          {entry.galerie.length}
                        </span>
                      ) : null}
                    </TableCell>
                    <TableCell className="hidden text-muted-foreground lg:table-cell">
                      {dateFormatter.format(new Date(entry.updated_at))}
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex items-center justify-end gap-1">
                        <Button
                          variant="ghost"
                          size="icon-sm"
                          aria-label={`Editează ${label}`}
                          nativeButton={false}
                          render={<Link href={`/admin/istorie/${entry.id}`} />}
                        >
                          <PencilIcon />
                        </Button>
                        <DeleteIstorieButton id={entry.id} label={label} />
                      </div>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </div>
      )}
    </>
  );
}
