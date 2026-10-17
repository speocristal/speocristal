import Link from "next/link";
import { ExternalLinkIcon } from "lucide-react";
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
import type { PesteraClubLinkSummary } from "@/lib/rapoarte-tura-pesteri-club-data";
import {
  raportTuraCountByYear,
  raportTuraListTitle,
  raportTuraNumeList,
  raportTuraPerioadaLabel,
  type RaportTuraEntry,
} from "@/lib/rapoarte-tura";

const mobileInlineLabelClassName = "font-medium text-muted-foreground";

function tureLabel(count: number) {
  return count === 1 ? "1 tură" : `${count} ture`;
}

function RaportOpenButton({ href, title }: { href: string; title: string }) {
  return (
    <Button
      variant="ghost"
      size="icon-sm"
      aria-label={`Deschide ${title}`}
      nativeButton={false}
      render={<Link href={href} />}
    >
      <ExternalLinkIcon />
    </Button>
  );
}

function PesteriCell({
  pesteri,
  pesteriLinkBasePath,
}: {
  pesteri: PesteraClubLinkSummary[];
  pesteriLinkBasePath?: string;
}) {
  if (pesteri.length === 0) {
    return <span className="text-muted-foreground">—</span>;
  }

  return (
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
  );
}

type MembruProfileRapoarteSectionProps = {
  rapoarte: RaportTuraEntry[];
  pesteriByRaport: Map<number, PesteraClubLinkSummary[]>;
  detailHref: (raportId: number) => string;
  pesteriLinkBasePath?: string;
};

export function MembruProfileRapoarteSection({
  rapoarte,
  pesteriByRaport,
  detailHref,
  pesteriLinkBasePath,
}: MembruProfileRapoarteSectionProps) {
  const byYear = raportTuraCountByYear(rapoarte);

  return (
    <AdminBentoTile className="w-full gap-4 p-4 sm:p-6">
      <div>
        <h2 className="text-xs font-semibold uppercase tracking-[0.12em] text-muted-foreground">
          Rapoarte de tură
        </h2>
        <p className="mt-1 text-sm text-muted-foreground">
          {rapoarte.length === 0
            ? "Niciun raport activ în care a participat."
            : `${rapoarte.length} ${rapoarte.length === 1 ? "raport" : "rapoarte"} ca participant.`}
        </p>
      </div>

      {byYear.length > 0 ? (
        <div>
          <h3 className="text-[11px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
            Ture pe ani
          </h3>
          <ul className="mt-3 flex flex-wrap gap-2">
            {byYear.map(({ year, count }) => (
              <li
                key={year}
                className="flex items-baseline gap-2 rounded-lg border border-border/55 bg-muted/20 px-3 py-2 text-sm"
              >
                <span className="font-semibold tabular-nums text-foreground">{year}</span>
                <span className="text-muted-foreground">{tureLabel(count)}</span>
              </li>
            ))}
          </ul>
        </div>
      ) : null}

      {rapoarte.length > 0 ? (
        <div className="overflow-hidden rounded-lg border border-border/60">
          <ul className="divide-y divide-border/60 md:hidden">
            {rapoarte.map((raport) => {
              const title = raportTuraListTitle(raport);
              const href = detailHref(raport.id);
              const pesteri = pesteriByRaport.get(raport.id) ?? [];

              return (
                <li key={raport.id} className="px-4 py-4 sm:px-5">
                  <div className="flex items-start gap-2">
                    <Link
                      href={href}
                      className="min-w-0 flex-1 font-medium leading-snug hover:underline"
                    >
                      {raportTuraNumeList(raport)}
                    </Link>
                    <RaportOpenButton href={href} title={title} />
                  </div>
                  <div className="mt-2 space-y-1 text-sm">
                    <p className="text-muted-foreground">
                      <span className={mobileInlineLabelClassName}>Data: </span>
                      <span className="tabular-nums text-foreground">
                        {raportTuraPerioadaLabel(raport)}
                      </span>
                    </p>
                    <p className="min-w-0 text-muted-foreground">
                      <span className={mobileInlineLabelClassName}>Peșteră: </span>
                      <PesteriCell pesteri={pesteri} pesteriLinkBasePath={pesteriLinkBasePath} />
                    </p>
                  </div>
                </li>
              );
            })}
          </ul>

          <Table className="admin-bento-table hidden md:table">
            <TableHeader>
              <TableRow className="hover:bg-transparent">
                <TableHead className="h-11 min-w-[8rem] px-5">Nume</TableHead>
                <TableHead className="px-5">Data / perioada</TableHead>
                <TableHead className="px-5">Peșteră</TableHead>
                <TableHead className="w-16 px-5 text-right">
                  <span className="sr-only">Deschide</span>
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {rapoarte.map((raport) => {
                const title = raportTuraListTitle(raport);
                const href = detailHref(raport.id);
                const pesteri = pesteriByRaport.get(raport.id) ?? [];

                return (
                  <TableRow key={raport.id} className="hover:bg-muted/30">
                    <TableCell className="max-w-xs px-5 whitespace-normal">
                      <Link href={href} className="font-medium hover:underline">
                        {raportTuraNumeList(raport)}
                      </Link>
                    </TableCell>
                    <TableCell className="px-5 tabular-nums text-muted-foreground">
                      {raportTuraPerioadaLabel(raport)}
                    </TableCell>
                    <TableCell className="max-w-md px-5 whitespace-normal text-muted-foreground">
                      <PesteriCell pesteri={pesteri} pesteriLinkBasePath={pesteriLinkBasePath} />
                    </TableCell>
                    <TableCell className="px-5 text-right">
                      <RaportOpenButton href={href} title={title} />
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </div>
      ) : null}
    </AdminBentoTile>
  );
}
