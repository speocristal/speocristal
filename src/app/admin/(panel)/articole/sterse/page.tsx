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
import { ADMIN_NO_ACCESS_PATH, requireAdmin } from "@/lib/admin/auth";
import {
  articolMembruDataLabel,
  articolMembruListTitle,
} from "@/lib/articol-membru";
import { getArticoleMembruSterse } from "@/lib/articol-membru-data";
import { redirect } from "next/navigation";
import { ArticoleMembruTabs } from "../ArticoleMembruTabs";
import { PurgeArticolMembruButton } from "../PurgeArticolMembruButton";
import { RestoreArticolMembruButton } from "../RestoreArticolMembruButton";

export const metadata: Metadata = { title: "Istoric șterse · Articole" };

const stersFormatter = new Intl.DateTimeFormat("ro-RO", {
  day: "numeric",
  month: "short",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
});

export default async function AdminArticoleStersePage() {
  const session = await requireAdmin();
  if (!session.canDeleteClubEntries) {
    redirect(ADMIN_NO_ACCESS_PATH);
  }

  const entries = await getArticoleMembruSterse();

  return (
    <AdminShell
      toolbar={
        <ArticoleMembruTabs showSterseTab stersCount={entries.length} className="w-full" />
      }
    >
      <AdminPageIntro
        title="Istoric șterse"
        description={
          <>
            {entries.length}{" "}
            {entries.length === 1 ? "articol șters" : "articole șterse"} · restaurează sau
            elimină definitiv (doar administrator)
          </>
        }
      />

      {entries.length === 0 ? (
        <AdminBentoTile className="items-center py-16 text-center text-sm text-muted-foreground">
          Nu există articole în istoric. Ștergerile din listă apar aici.
        </AdminBentoTile>
      ) : (
        <AdminBentoTile className="gap-0 overflow-hidden p-0 sm:p-0">
          <Table className="admin-bento-table">
            <TableHeader>
              <TableRow className="hover:bg-transparent">
                <TableHead className="h-11 min-w-[10rem] px-5">Titlu</TableHead>
                <TableHead className="px-5">Întocmit</TableHead>
                <TableHead className="px-5">Data</TableHead>
                <TableHead className="hidden px-5 md:table-cell">Șters la</TableHead>
                <TableHead className="min-w-[14rem] px-5 text-right">Acțiuni</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {entries.map((entry) => {
                const title = articolMembruListTitle(entry);
                return (
                  <TableRow key={entry.id} className="hover:bg-muted/30">
                    <TableCell className="max-w-xs px-5 whitespace-normal font-medium">
                      <span className="line-clamp-2">{title}</span>
                    </TableCell>
                    <TableCell className="px-5 text-muted-foreground">{entry.intocmit}</TableCell>
                    <TableCell className="px-5 tabular-nums text-muted-foreground">
                      {articolMembruDataLabel(entry.data_articol)}
                    </TableCell>
                    <TableCell className="hidden px-5 text-muted-foreground md:table-cell tabular-nums">
                      {entry.sters_la
                        ? stersFormatter.format(new Date(entry.sters_la))
                        : "—"}
                    </TableCell>
                    <TableCell className="px-5 text-right">
                      <div className="flex flex-wrap items-center justify-end gap-2">
                        <RestoreArticolMembruButton id={entry.id} label={title} />
                        {session.isAdministrator ? (
                          <PurgeArticolMembruButton id={entry.id} label={title} />
                        ) : null}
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