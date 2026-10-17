import type { Metadata } from "next";
import { MountainIcon } from "lucide-react";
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
import { requireAdministrator } from "@/lib/admin/auth";
import { pesteraClubListTitle } from "@/lib/pesteri-club";
import { getPesteriClubSterse } from "@/lib/pesteri-club-data";
import { PesteriClubTabs } from "../PesteriClubTabs";
import { PurgePesteraClubButton } from "../PurgePesteraClubButton";
import { RestorePesteraClubButton } from "../RestorePesteraClubButton";

export const metadata: Metadata = { title: "Istoric șterse · Registru peșteri" };

const stersFormatter = new Intl.DateTimeFormat("ro-RO", {
  day: "numeric",
  month: "short",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
});

export default async function AdminPesteriClubStersePage() {
  await requireAdministrator();
  const entries = await getPesteriClubSterse();

  return (
    <AdminShell toolbar={<PesteriClubTabs stersCount={entries.length} className="w-full" />}>
      <AdminPageIntro
        title="Istoric șterse"
        icon={<MountainIcon className="size-5" aria-hidden />}
        description={
          <>
            {entries.length}{" "}
            {entries.length === 1 ? "intrare ștearsă" : "intrări șterse"} · restaurează sau
            elimină definitiv
          </>
        }
      />

      {entries.length === 0 ? (
        <AdminBentoTile className="items-center py-16 text-center text-sm text-muted-foreground">
          Nu există intrări în istoric. Ștergerile din registru apar aici.
        </AdminBentoTile>
      ) : (
        <AdminBentoTile className="gap-0 overflow-hidden p-0 sm:p-0">
          <Table className="admin-bento-table">
            <TableHeader>
              <TableRow className="hover:bg-transparent">
                <TableHead className="h-11 px-5">Nume</TableHead>
                <TableHead className="hidden px-5 md:table-cell">Șters la</TableHead>
                <TableHead className="min-w-[14rem] px-5 text-right">Acțiuni</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {entries.map((entry) => {
                const title = pesteraClubListTitle(entry);
                return (
                  <TableRow key={entry.id} className="hover:bg-muted/30">
                    <TableCell className="px-5 font-medium whitespace-normal">{title}</TableCell>
                    <TableCell className="hidden px-5 text-muted-foreground md:table-cell tabular-nums">
                      {entry.sters_la
                        ? stersFormatter.format(new Date(entry.sters_la))
                        : "—"}
                    </TableCell>
                    <TableCell className="px-5 text-right">
                      <div className="flex flex-wrap items-center justify-end gap-2">
                        <RestorePesteraClubButton id={entry.id} label={title} />
                        <PurgePesteraClubButton id={entry.id} label={title} />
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
