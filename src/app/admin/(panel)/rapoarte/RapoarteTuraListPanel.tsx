import Link from "next/link";
import { ExternalLinkIcon, PencilIcon } from "lucide-react";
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
import { cn } from "@/lib/utils";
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
  vertical = false,
}: {
  title: string;
  entryId: number;
  detailHref: string;
  editHref: string;
  canEdit: boolean;
  canDelete: boolean;
  vertical?: boolean;
}) {
  return (
    <div
      className={cn(
        "rapoarte-row-actions flex shrink-0 justify-end gap-0.5",
        vertical ? "flex-col items-center self-start pt-0.5" : "flex-row items-center gap-1",
      )}
    >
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
    <AdminBentoTile className="rapoarte-list-surface gap-0 overflow-hidden p-0 sm:p-0">
      <ul className="divide-y divide-border/60 md:hidden">
        {entries.map((entry) => {
          const title = raportTuraListTitle(entry);
          const detailHref = `${basePath}/${entry.id}`;
          const editHref = `${detailHref}/edit`;
          const pesteri = pesteriByRaport.get(entry.id) ?? [];

          return (
            <li key={entry.id} className="rapoarte-mobile-row px-4 py-3 sm:px-5 sm:py-4">
              <div className="flex items-start gap-3">
                <Link
                  href={detailHref}
                  className="shrink-0 rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <RaportTuraListThumbnail entry={entry} />
                </Link>
                <div className="relative min-w-0 flex-1">
                  <Link
                    href={detailHref}
                    className="block pr-9 font-medium leading-snug hover:underline"
                  >
                    {raportTuraNumeList(entry)}
                  </Link>
                  <div className="absolute top-0 right-0">
                    <RaportTuraRowActions
                      title={title}
                      detailHref={detailHref}
                      editHref={editHref}
                      canEdit={canEdit}
                      canDelete={canDelete}
                      entryId={entry.id}
                      vertical
                    />
                  </div>
                </div>
              </div>
              <div className="mt-1.5 space-y-0.5 text-sm">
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

      <Table className="admin-bento-table rapoarte-table hidden w-full table-fixed md:table">
        <TableHeader>
          <TableRow className="hover:bg-transparent">
            <TableHead className="w-auto px-5">Raport de tură</TableHead>
            <TableHead className="w-[19%] px-4 lg:w-[15%]">Data / perioada</TableHead>
            <TableHead className="hidden w-[22%] px-4 lg:table-cell">Peșteri</TableHead>
            <TableHead className="w-[23%] px-4 lg:w-[18%]">Întocmit</TableHead>
            <TableHead className="w-[7.5rem] px-4 text-right">
              <span className="sr-only">Acțiuni</span>
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {entries.map((entry) => {
            const title = raportTuraListTitle(entry);
            const detailHref = `${basePath}/${entry.id}`;
            const editHref = `${detailHref}/edit`;
            const pesteri = pesteriByRaport.get(entry.id) ?? [];

            return (
              <TableRow key={entry.id} className="group">
                <TableCell className="px-5 py-4 whitespace-normal">
                  <div className="flex items-center gap-3">
                    <Link
                      href={detailHref}
                      aria-label={`Deschide ${title}`}
                      className="shrink-0 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      <RaportTuraListThumbnail entry={entry} className="rounded-lg" />
                    </Link>
                    <div className="min-w-0 flex-1">
                      <Link
                        href={detailHref}
                        className="line-clamp-3 font-semibold leading-relaxed text-foreground hover:text-primary hover:underline underline-offset-4"
                      >
                        {raportTuraNumeList(entry)}
                      </Link>
                    </div>
                  </div>
                </TableCell>
                <TableCell className="px-4 text-sm whitespace-normal tabular-nums text-foreground/75">
                  {raportTuraPerioadaLabel(entry)}
                </TableCell>
                <TableCell className="hidden px-4 whitespace-normal lg:table-cell">
                  {pesteri.length === 0 ? (
                    <span className="text-muted-foreground">—</span>
                  ) : (
                    <ul className="flex flex-wrap gap-1.5">
                      {pesteri.map((pestera) => (
                        <li key={pestera.id} className="leading-snug">
                          {pesteriLinkBasePath ? (
                            <Link
                              href={`${pesteriLinkBasePath}/${pestera.id}`}
                              className="inline-block rounded-md border border-primary/10 bg-primary/5 px-2 py-1 text-xs font-medium text-primary transition-colors hover:bg-primary/10 hover:underline underline-offset-2"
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
                  className="px-4 text-sm whitespace-normal text-foreground/70"
                  title={entry.intocmit}
                >
                  <span className="block break-words leading-relaxed">{entry.intocmit}</span>
                </TableCell>
                <TableCell className="px-4 text-right">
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
