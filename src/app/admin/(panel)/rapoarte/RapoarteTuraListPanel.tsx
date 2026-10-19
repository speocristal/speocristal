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
import { RaportTuraListThumbnail } from "./RaportTuraListThumbnail";

type RapoarteTuraListPanelProps = {
  entries: RaportTuraEntry[];
  pesteriByRaport: Map<number, PesteraClubLinkSummary[]>;
  basePath: string;
  canEdit: boolean;
  canDelete?: boolean;
  pesteriLinkBasePath?: string;
};

const mobileInlineLabelClassName = "font-medium text-muted-foreground";

function RaportTuraRowActions({
  title,
  entryId,
  detailHref,
  editHref,
  canEdit,
  canDelete,
}: {
  title: string;
  entryId: number;
  detailHref: string;
  editHref: string;
  canEdit: boolean;
  canDelete: boolean;
}) {
  return (
    <div className="flex shrink-0 items-center justify-end gap-1">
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
      {canEdit && canDelete ? <DeleteRaportTuraButton id={entryId} label={title} /> : null}
    </div>
  );
}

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
      <ul className="divide-y divide-border/60 md:hidden">
        {entries.map((entry) => {
          const title = raportTuraListTitle(entry);
          const detailHref = `${basePath}/${entry.id}`;
          const editHref = `${detailHref}/edit`;
          const pesteri = pesteriByRaport.get(entry.id) ?? [];

          return (
            <li key={entry.id} className="px-4 py-4 sm:px-5">
              <div className="flex items-start gap-3">
                <Link
                  href={detailHref}
                  className="shrink-0 rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <RaportTuraListThumbnail entry={entry} />
                </Link>
                <Link
                  href={detailHref}
                  className="min-w-0 flex-1 font-medium leading-snug hover:underline"
                >
                  {raportTuraNumeList(entry)}
                </Link>
                <RaportTuraRowActions
                  title={title}
                  detailHref={detailHref}
                  editHref={editHref}
                  canEdit={canEdit}
                  canDelete={canDelete}
                  entryId={entry.id}
                />
              </div>
              <div className="mt-2 space-y-1 text-sm">
                <p className="text-muted-foreground">
                  <span className={mobileInlineLabelClassName}>Data: </span>
                  <span className="tabular-nums text-foreground">
                    {raportTuraPerioadaLabel(entry)}
                  </span>
                </p>
                <p className="min-w-0 text-muted-foreground">
                  <span className={mobileInlineLabelClassName}>Peșteră: </span>
                  {pesteri.length === 0 ? (
                    <span>—</span>
                  ) : (
                    <span className="inline text-foreground">
                      {pesteri.map((pestera, index) => (
                        <span key={pestera.id}>
                          {index > 0 ? ", " : null}
                          {pesteriLinkBasePath ? (
                            <Link
                              href={`${pesteriLinkBasePath}/${pestera.id}`}
                              className="font-medium text-primary underline decoration-primary/35 underline-offset-[3px] transition-colors hover:decoration-primary"
                            >
                              {pestera.nume}
                            </Link>
                          ) : (
                            pestera.nume
                          )}
                        </span>
                      ))}
                    </span>
                  )}
                </p>
              </div>
            </li>
          );
        })}
      </ul>

      <Table className="admin-bento-table hidden w-full table-fixed md:table">
        <TableHeader>
          <TableRow className="hover:bg-transparent">
            <TableHead className="h-11 w-[35%] min-w-[12rem] px-5">Nume</TableHead>
            <TableHead className="w-[7.5rem] px-5">Data / perioada</TableHead>
            <TableHead className="hidden w-[14rem] px-5 lg:table-cell">Peșteri</TableHead>
            <TableHead className="hidden w-[8.5rem] max-w-[8.5rem] px-5 md:table-cell">
              Întocmit
            </TableHead>
            <TableHead className="hidden w-14 px-5 text-right lg:table-cell">
              <span className="sr-only">Imagini</span>
            </TableHead>
            <TableHead className="w-[6.5rem] px-5 text-right">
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
                <TableCell className="px-5 whitespace-normal">
                  <div className="flex items-start gap-3">
                    <Link
                      href={detailHref}
                      className="shrink-0 rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      <RaportTuraListThumbnail entry={entry} />
                    </Link>
                    <Link
                      href={detailHref}
                      className="line-clamp-3 min-w-0 flex-1 font-medium hover:underline"
                    >
                      {raportTuraNumeList(entry)}
                    </Link>
                  </div>
                </TableCell>
                <TableCell className="px-5 text-sm whitespace-normal tabular-nums text-muted-foreground">
                  {raportTuraPerioadaLabel(entry)}
                </TableCell>
                <TableCell className="hidden px-5 whitespace-normal lg:table-cell">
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
                <TableCell
                  className="hidden max-w-[8.5rem] px-5 text-sm text-muted-foreground md:table-cell"
                  title={entry.intocmit}
                >
                  <span className="block truncate">{entry.intocmit}</span>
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
                  <RaportTuraRowActions
                    title={title}
                    detailHref={detailHref}
                    editHref={editHref}
                    canEdit={canEdit}
                    canDelete={canDelete}
                    entryId={entry.id}
                  />
                </TableCell>
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
    </AdminBentoTile>
  );
}
