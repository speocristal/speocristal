import type { Metadata } from "next";
import { AdminBentoTile } from "@/app/admin/_components/AdminBentoTile";
import { AdminPageIntro } from "@/app/admin/_components/AdminPageIntro";
import { AdminShell } from "@/app/admin/_components/AdminShell";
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
  raportTuraExcerpt,
  raportTuraListTitle,
  raportTuraPerioadaLabel,
} from "@/lib/rapoarte-tura";
import { getRapoarteTuraSterse } from "@/lib/rapoarte-tura-data";
import { PurgeRaportTuraButton } from "../PurgeRaportTuraButton";
import { RapoarteTuraTabs } from "../RapoarteTuraTabs";
import { RestoreRaportTuraButton } from "../RestoreRaportTuraButton";

export const metadata: Metadata = { title: "Istoric șterse · Rapoarte de tură" };

const stersFormatter = new Intl.DateTimeFormat("ro-RO", {
  day: "numeric",
  month: "short",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
});

export default async function AdminRapoarteStersePage() {
  await requireAdmin();
  const entries = await getRapoarteTuraSterse();

  return (
    <AdminShell toolbar={<RapoarteTuraTabs stersCount={entries.length} className="w-full" />}>
      <AdminPageIntro
        title="Istoric șterse"
        description={
          <>
            {entries.length}{" "}
            {entries.length === 1 ? "raport șters" : "rapoarte șterse"} · restaurează sau
            elimină definitiv
          </>
        }
      />

      {entries.length === 0 ? (
        <AdminBentoTile className="items-center py-16 text-center text-sm text-muted-foreground">
          Nu există rapoarte în istoric. Ștergerile din listă apar aici.
        </AdminBentoTile>
      ) : (
        <AdminBentoTile className="gap-0 overflow-hidden p-0 sm:p-0">
          <Table className="admin-bento-table">
            <TableHeader>
              <TableRow className="hover:bg-transparent">
                <TableHead className="h-11 w-20 px-5">Nr.</TableHead>
                <TableHead className="px-5">Data / perioada</TableHead>
                <TableHead className="px-5">Locul</TableHead>
                <TableHead className="hidden px-5 md:table-cell">Șters la</TableHead>
                <TableHead className="min-w-[14rem] px-5 text-right">Acțiuni</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {entries.map((entry) => {
                const title = raportTuraListTitle(entry);
                return (
                  <TableRow key={entry.id} className="hover:bg-muted/30">
                    <TableCell className="px-5 font-medium tabular-nums">{entry.nr}</TableCell>
                    <TableCell className="px-5 text-muted-foreground whitespace-normal">
                      {raportTuraPerioadaLabel(entry)}
                    </TableCell>
                    <TableCell className="max-w-xl px-5 whitespace-normal">
                      <span className="font-medium">{entry.locul}</span>
                      <p className="mt-0.5 line-clamp-1 text-muted-foreground">
                        {raportTuraExcerpt(entry, 100)}
                      </p>
                    </TableCell>
                    <TableCell className="hidden px-5 text-muted-foreground md:table-cell tabular-nums">
                      {entry.sters_la
                        ? stersFormatter.format(new Date(entry.sters_la))
                        : "—"}
                    </TableCell>
                    <TableCell className="px-5 text-right">
                      <div className="flex flex-wrap items-center justify-end gap-2">
                        <RestoreRaportTuraButton id={entry.id} label={title} />
                        <PurgeRaportTuraButton id={entry.id} label={title} />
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
