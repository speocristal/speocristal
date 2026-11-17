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
import {
  articolMembruDataLabel,
  articolMembruListTitle,
  type ArticolMembruEntry,
} from "@/lib/articol-membru";
import type { PesteraClubLinkSummary } from "@/lib/articol-membru-pesteri-club-data";
import {
  canManageArticolMembruAsMember,
  canManageArticolMembruOnPanel,
} from "@/lib/articol-membru-permissions";
import type { AdminSession } from "@/lib/admin/auth";
import { cn } from "@/lib/utils";
import { DeleteArticolMembruButton } from "./DeleteArticolMembruButton";
import { ArticolMembruListThumbnail } from "./ArticolMembruListThumbnail";

type ArticoleMembruListPanelProps = {
  entries: ArticolMembruEntry[];
  pesteriByArticol: Map<number, PesteraClubLinkSummary[]>;
  basePath: string;
  sessionUserId: string;
  /** Panou club vs zona membru — reguli diferite pentru acțiuni pe rând. */
  listContext: "panel" | "member";
  canModerate: boolean;
  pesteriLinkBasePath?: string;
  emptyHint?: string;
};

const mobileInlineLabelClassName = "font-medium text-muted-foreground";

function canManageRow(
  session: Pick<AdminSession, "userId" | "canDeleteClubEntries">,
  creat_de: string,
  listContext: "panel" | "member",
) {
  return listContext === "member"
    ? canManageArticolMembruAsMember(session, creat_de)
    : canManageArticolMembruOnPanel(session, creat_de);
}

function ArticolMembruRowActions({
  title,
  entryId,
  detailHref,
  editHref,
  canManage,
  vertical = false,
}: {
  title: string;
  entryId: number;
  detailHref: string;
  editHref: string;
  canManage: boolean;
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
      {canManage ? (
        <>
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label={`Editează ${title}`}
            nativeButton={false}
            render={<Link href={editHref} />}
          >
            <PencilIcon />
          </Button>
          <DeleteArticolMembruButton id={entryId} label={title} appearance="icon" />
        </>
      ) : null}
    </div>
  );
}

export function ArticoleMembruListPanel({
  entries,
  pesteriByArticol,
  basePath,
  sessionUserId,
  listContext,
  canModerate,
  pesteriLinkBasePath,
  emptyHint,
}: ArticoleMembruListPanelProps) {
  const session = { userId: sessionUserId, canDeleteClubEntries: canModerate };

  if (entries.length === 0) {
    return (
      <AdminBentoTile className="items-center py-16 text-center text-sm text-muted-foreground">
        {emptyHint ?? "Nu există încă articole."}
      </AdminBentoTile>
    );
  }

  return (
    <AdminBentoTile className="rapoarte-list-surface gap-0 overflow-hidden p-0 sm:p-0">
      <ul className="divide-y divide-border/60 md:hidden">
        {entries.map((entry) => {
          const title = articolMembruListTitle(entry);
          const detailHref = `${basePath}/${entry.id}`;
          const editHref = `${detailHref}/edit`;
          const pesteri = pesteriByArticol.get(entry.id) ?? [];
          const canManage = canManageRow(session, entry.creat_de, listContext);

          return (
            <li key={entry.id} className="rapoarte-mobile-row px-4 py-3 sm:px-5 sm:py-4">
              <div className="flex items-start gap-3">
                <Link
                  href={detailHref}
                  className="shrink-0 rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <ArticolMembruListThumbnail entry={entry} />
                </Link>
                <div className="relative min-w-0 flex-1">
                  <Link
                    href={detailHref}
                    className="block pr-9 font-medium leading-snug hover:underline"
                  >
                    {title}
                  </Link>
                  <div className="absolute top-0 right-0">
                    <ArticolMembruRowActions
                      title={title}
                      detailHref={detailHref}
                      editHref={editHref}
                      canManage={canManage}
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
                    {articolMembruDataLabel(entry.data_articol)}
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
            <TableHead className="w-auto px-5">Articol</TableHead>
            <TableHead className="w-[19%] px-4 lg:w-[15%]">Data</TableHead>
            <TableHead className="hidden w-[22%] px-4 lg:table-cell">Peșteri</TableHead>
            <TableHead className="w-[23%] px-4 lg:w-[18%]">Întocmit</TableHead>
            <TableHead className="w-[7.5rem] px-4 text-right">
              <span className="sr-only">Acțiuni</span>
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {entries.map((entry) => {
            const title = articolMembruListTitle(entry);
            const detailHref = `${basePath}/${entry.id}`;
            const editHref = `${detailHref}/edit`;
            const pesteri = pesteriByArticol.get(entry.id) ?? [];
            const canManage = canManageRow(session, entry.creat_de, listContext);

            return (
              <TableRow key={entry.id} className="group">
                <TableCell className="px-5 py-4 whitespace-normal">
                  <div className="flex items-center gap-3">
                    <Link
                      href={detailHref}
                      aria-label={`Deschide ${title}`}
                      className="shrink-0 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      <ArticolMembruListThumbnail entry={entry} className="rounded-lg" />
                    </Link>
                    <div className="min-w-0 flex-1">
                      <Link
                        href={detailHref}
                        className="line-clamp-3 font-semibold leading-relaxed text-foreground hover:text-primary hover:underline underline-offset-4"
                      >
                        {title}
                      </Link>
                    </div>
                  </div>
                </TableCell>
                <TableCell className="px-4 text-sm whitespace-normal tabular-nums text-foreground/75">
                  {articolMembruDataLabel(entry.data_articol)}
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
                  <ArticolMembruRowActions
                    title={title}
                    detailHref={detailHref}
                    editHref={editHref}
                    canManage={canManage}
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