import Link from "next/link";
import { ImagesIcon, PencilIcon } from "lucide-react";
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
import { Badge } from "@/components/admin-ui/badge";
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
            {canEdit ? (
              <TableHead className="w-28 px-5 text-right">
                <span className="sr-only">Acțiuni</span>
              </TableHead>
            ) : null}
          </TableRow>
        </TableHeader>
        <TableBody>
          {entries.map((entry) => {
            const title = raportTuraListTitle(entry);
            const detailHref = `${basePath}/${entry.id}`;
            const editHref = `${detailHref}/edit`;
            const imageCount = entry.galerie.length + (entry.imagine_coperta ? 1 : 0);
            const pesteri = pesteriByRaport.get(entry.id) ?? [];

            return (
              <TableRow key={entry.id} className="hover:bg-muted/30">
                <TableCell className="max-w-xs px-5 whitespace-normal">
                  <Link href={detailHref} className="line-clamp-2 font-medium hover:underline">
                    {raportTuraNumeList(entry)}
                  </Link>
                </TableCell>
                <TableCell className="px-5 whitespace-normal text-muted-foreground">
                  <Link href={detailHref} className="hover:underline">
                    {raportTuraPerioadaLabel(entry)}
                  </Link>
                </TableCell>
                <TableCell className="max-w-xl px-5 whitespace-normal">
                  <Link href={detailHref} className="font-medium hover:underline">
                    {entry.locul}
                  </Link>
                </TableCell>
                <TableCell className="hidden max-w-xs px-5 whitespace-normal lg:table-cell">
                  {pesteri.length === 0 ? (
                    <span className="text-muted-foreground">—</span>
                  ) : (
                    <ul className="flex flex-wrap gap-1.5">
                      {pesteri.map((pestera) => (
                        <li key={pestera.id}>
                          {pesteriLinkBasePath ? (
                            <Link href={`${pesteriLinkBasePath}/${pestera.id}`}>
                              <Badge
                                variant="secondary"
                                className="max-w-[12rem] truncate rounded-full font-normal hover:bg-secondary/80"
                              >
                                {pestera.nume}
                              </Badge>
                            </Link>
                          ) : (
                            <Badge
                              variant="secondary"
                              className="max-w-[12rem] truncate rounded-full font-normal"
                            >
                              {pestera.nume}
                            </Badge>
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
                    <Link
                      href={detailHref}
                      className="inline-flex items-center gap-1 tabular-nums hover:text-foreground"
                      title="Imagini (copertă + galerie)"
                    >
                      <ImagesIcon className="size-3.5" aria-hidden />
                      {imageCount}
                    </Link>
                  ) : null}
                </TableCell>
                {canEdit ? (
                  <TableCell className="px-5 text-right">
                    <div className="flex items-center justify-end gap-1">
                      <Button
                        variant="ghost"
                        size="icon-sm"
                        aria-label={`Editează ${title}`}
                        nativeButton={false}
                        render={<Link href={editHref} />}
                      >
                        <PencilIcon />
                      </Button>
                      {canDelete ? (
                        <DeleteRaportTuraButton id={entry.id} label={title} />
                      ) : null}
                    </div>
                  </TableCell>
                ) : null}
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
    </AdminBentoTile>
  );
}
