import Link from "next/link";
import { AdminBentoTile } from "@/app/admin/_components/AdminBentoTile";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/admin-ui/table";
import {
  raportTuraCountByYear,
  raportTuraNumeList,
  raportTuraPerioadaLabel,
  type RaportTuraEntry,
} from "@/lib/rapoarte-tura";

function tureLabel(count: number) {
  return count === 1 ? "1 tură" : `${count} ture`;
}

type MembruProfileRapoarteSectionProps = {
  rapoarte: RaportTuraEntry[];
  detailHref: (raportId: number) => string;
};

export function MembruProfileRapoarteSection({
  rapoarte,
  detailHref,
}: MembruProfileRapoarteSectionProps) {
  const byYear = raportTuraCountByYear(rapoarte);

  return (
    <AdminBentoTile className="max-w-2xl gap-4 p-4 sm:p-6">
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
          <Table className="admin-bento-table">
            <TableHeader>
              <TableRow className="hover:bg-transparent">
                <TableHead className="h-11 px-5">Nume</TableHead>
                <TableHead className="px-5">Data / perioada</TableHead>
                <TableHead className="px-5">Locul</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {rapoarte.map((raport) => (
                <TableRow key={raport.id} className="hover:bg-muted/30">
                  <TableCell className="max-w-xs px-5 whitespace-normal">
                    <Link href={detailHref(raport.id)} className="font-medium hover:underline">
                      {raportTuraNumeList(raport)}
                    </Link>
                  </TableCell>
                  <TableCell className="px-5 tabular-nums text-muted-foreground">
                    {raportTuraPerioadaLabel(raport)}
                  </TableCell>
                  <TableCell className="max-w-md px-5 whitespace-normal text-muted-foreground">
                    {raport.locul}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      ) : null}
    </AdminBentoTile>
  );
}
