import Link from "next/link";
import { ExternalLinkIcon, ImagesIcon, PencilIcon } from "lucide-react";
import { AdminBentoTile } from "@/app/admin/_components/AdminBentoTile";
import { Button } from "@/components/admin-ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/admin-ui/table";
import type { RaportTuraEntry } from "@/lib/rapoarte-tura";
import {
  raportTuraNumeList,
  raportTuraListTitle,
  raportTuraPerioadaLabel,
} from "@/lib/rapoarte-tura";
import type { PesteraClubLinkSummary } from "@/lib/rapoarte-tura-pesteri-club-data";
import { DeleteRaportTuraButton } from "./DeleteRaportTuraButton";

type RapoarteTuraListPanelProps = {
  entries: RaportTuraEntry[];
  pesteriByRaport: Map<number, PesteraClubLinkSummary[]>;
  basePath: string;
  canEdit: boolean;
  canDelete?: boolean;
  pesteriLinkBasePath?: string;
};

export function RapoarteTuraListPanel({
  entries,
  pesteriByRaport,
  basePath,
  canEdit,
  canDelete = false,
  pesteriLinkBasePath,
}: RapoarteTuraListPanelProps) {
  if (entries.length === 0) {
    return (
      <AdminBentoTile className="items-center py-16 text-center text-sm text-muted-foreground">
        {canEdit
          ? "Nu există încă rapoarte. Adaugă primul raport de tură."
          : "Nu există încă rapoarte de tură."}
      </AdminBentoTile>
    );
  }

  return (
    <AdminBentoTile className="gap-0 overflow-hidden p-0 sm:p-0">
      <Table className="admin-bento-table">
        <TableHeader>
          <TableRow className="hover:bg-transparent">
            <TableHead className="h-11 min-w-[8rem] px-5">Nume</TableHead>
            <TableHead className="px-5">Data / perioada</TableHead>
            <TableHead className="px-5">Locul</TableHead>
            <TableHead className="hidden min-w-[10rem] px-5 lg:table-cell">Peșteri</TableHead>
            <TableHead className="hidden px-5 md:table-cell">Întocmit</TableHead>
            <TableHead className="hidden px-5 text-right lg:table-cell">
              <span className="sr-only">Imagini</span>
            </TableHead>
            <TableHead className="w-28 px-5 text-right">
              <span className="sr-only">Acțiuni</span>
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {entries.map((entry) => {
            const title = raportTuraListTitle(entry);
            const detailHref = `${basePath}/${entry.id}`;
            const editHref = `${detailHref}/edit`;
            const imageCount = entry.galerie.length;
            const pesteri = pesteriByRaport.get(entry.id) ?? [];

            return (
              <TableRow key={entry.id} className="hover:bg-muted/30">
                <TableCell className="max-w-xs px-5 whitespace-normal">
                  <Link href={detailHref} className="line-clamp-2 font-medium hover:underline">
                    {raportTuraNumeList(entry)}
                  </Link>
                </TableCell>
                <TableCell className="px-5 whitespace-normal tabular-nums text-muted-foreground">
                  {raportTuraPerioadaLabel(entry)}
                </TableCell>
                <TableCell className="max-w-xl px-5 whitespace-normal text-muted-foreground">
                  {entry.locul}
                </TableCell>
                <TableCell className="hidden max-w-xs px-5 whitespace-normal lg:table-cell">
                  {pesteri.length === 0 ? (
                    <span className="text-muted-foreground">—</span>
                  ) : (
                    <ul className="space-y-1">
                      {pesteri.map((pestera) => (
                        <li key={pestera.id} className="leading-snug">
                          {pesteriLinkBasePath ? (
                            <Link
                              href={`${pesteriLinkBasePath}/${pestera.id}`}
                              className="text-sm text-primary underline decoration-primary/35 underline-offset-[3px] transition-colors hover:decoration-primary"
                            >
                              {pestera.nume}
                            </Link>
                          ) : (
                            <span className="text-sm text-muted-foreground">{pestera.nume}</span>
                          )}
                        </li>
                      ))}
                    </ul>
                  )}
                </TableCell>
                <TableCell className="hidden px-5 text-muted-foreground md:table-cell">
                  {entry.intocmit}
                </TableCell>
                <TableCell className="hidden px-5 text-right text-muted-foreground lg:table-cell">
                  {imageCount > 0 ? (
                    <span
                      className="inline-flex items-center gap-1 tabular-nums"
                      title="Imagini (copertă + galerie)"
                    >
                      <ImagesIcon className="size-3.5" aria-hidden />
                      {imageCount}
                    </span>
                  ) : null}
                </TableCell>
                <TableCell className="px-5 text-right">
                  <div className="flex items-center justify-end gap-1">
                    <Button
                      variant="ghost"
                      size="icon-sm"
                      aria-label={`Deschide ${title}`}
                      nativeButton={false}
                      render={<Link href={detailHref} />}
                    >
                      <ExternalLinkIcon />
                    </Button>
                    {canEdit ? (
                      <Button
                        variant="ghost"
                        size="icon-sm"
                        aria-label={`Editează ${title}`}
                        nativeButton={false}
                        render={<Link href={editHref} />}
                      >
                        <PencilIcon />
                      </Button>
                    ) : null}
                    {canEdit && canDelete ? (
                      <DeleteRaportTuraButton id={entry.id} label={title} />
                    ) : null}
                  </div>
                </TableCell>
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
    </AdminBentoTile>
  );
}
