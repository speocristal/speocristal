import type { Metadata } from "next";
import Link from "next/link";
import { ExternalLinkIcon, ImagesIcon, PencilIcon, PlusIcon } from "lucide-react";
import { AdminBentoTile } from "@/app/admin/_components/AdminBentoTile";
import { AdminPageIntro } from "@/app/admin/_components/AdminPageIntro";
import { AdminShell } from "@/app/admin/_components/AdminShell";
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
import { formatAn, ISTORIE_PAGE_TITLE } from "@/lib/istorie";
import { stripHtml } from "@/lib/noutati";
import { getIstorieEntries } from "@/lib/istorie-data";
import { DeleteIstorieButton } from "./DeleteIstorieButton";

export const metadata: Metadata = { title: ISTORIE_PAGE_TITLE };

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
  await requireModeratorPanel();
  const entries = await getIstorieEntries();

  return (
    <AdminShell
      section="istorie"
      toolbar={
        <Button nativeButton={false} render={<Link href="/admin/istorie/nou" />}>
          <PlusIcon />
          Adaugă an
        </Button>
      }
    >
      <AdminPageIntro
        title={ISTORIE_PAGE_TITLE}
        description={
          <>
            {entries.length} {entries.length === 1 ? "intrare" : "intrări"} · afișate public pe{" "}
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
      />

      {entries.length === 0 ? (
        <AdminBentoTile className="items-center py-16 text-center text-sm text-muted-foreground">
          Nu există încă intrări. Adaugă primul an.
        </AdminBentoTile>
      ) : (
        <AdminBentoTile className="gap-0 overflow-hidden p-0 sm:p-0">
          <Table className="admin-bento-table">
            <TableHeader>
              <TableRow className="hover:bg-transparent">
                <TableHead className="h-11 px-5">Perioadă</TableHead>
                <TableHead className="px-5">Descriere</TableHead>
                <TableHead className="hidden px-5 text-right md:table-cell">
                  <span className="sr-only">Imagini</span>
                </TableHead>
                <TableHead className="hidden px-5 lg:table-cell">Actualizat</TableHead>
                <TableHead className="w-24 px-5 text-right">
                  <span className="sr-only">Acțiuni</span>
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {entries.map((entry) => {
                const label = formatAn(entry.an, entry.an_sfarsit);

                return (
                  <TableRow key={entry.id} className="hover:bg-muted/30">
                    <TableCell className="px-5 font-medium">
                      <Link
                        href={`/admin/istorie/${entry.id}`}
                        className="hover:underline"
                      >
                        <Badge variant="secondary" className="rounded-full tabular-nums">
                          {label}
                        </Badge>
                      </Link>
                    </TableCell>
                    <TableCell className="max-w-xl px-5 whitespace-normal text-muted-foreground">
                      {excerpt(entry.descriere)}
                    </TableCell>
                    <TableCell className="hidden px-5 text-right text-muted-foreground md:table-cell">
                      {entry.galerie.length > 0 ? (
                        <span
                          className="inline-flex items-center gap-1 tabular-nums"
                          title="Imagini în galerie"
                        >
                          <ImagesIcon className="size-3.5" aria-hidden />
                          {entry.galerie.length}
                        </span>
                      ) : null}
                    </TableCell>
                    <TableCell className="hidden px-5 text-muted-foreground lg:table-cell">
                      {dateFormatter.format(new Date(entry.updated_at))}
                    </TableCell>
                    <TableCell className="px-5 text-right">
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
        </AdminBentoTile>
      )}
    </AdminShell>
  );
}
