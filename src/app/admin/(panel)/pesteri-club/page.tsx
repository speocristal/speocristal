import type { Metadata } from "next";
import Link from "next/link";
import { ExternalLinkIcon, MountainIcon, PencilIcon, PlusIcon } from "lucide-react";
import { AdminBentoTile } from "@/app/admin/_components/AdminBentoTile";
import { AdminPageIntro } from "@/app/admin/_components/AdminPageIntro";
import { AdminShell } from "@/app/admin/_components/AdminShell";
import { Button } from "@/components/admin-ui/button";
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
  PESTERI_CLUB_ADMIN_PATH,
  pesteraClubListTitle,
} from "@/lib/pesteri-club";
import {
  getPesteriClubEntries,
  getPesteriClubSterse,
} from "@/lib/pesteri-club-data";
import { DeletePesteraClubButton } from "./DeletePesteraClubButton";
import { PesteriClubTabs } from "./PesteriClubTabs";

export const metadata: Metadata = { title: "Registru peșteri" };

export default async function AdminPesteriClubPage() {
  const session = await requireAdmin();
  const canDelete = session.canDeleteClubEntries;
  const entries = await getPesteriClubEntries();
  const sters = await getPesteriClubSterse();

  return (
    <AdminShell
      toolbar={
        <div className="flex w-full flex-wrap items-center justify-between gap-x-4 gap-y-2">
          <PesteriClubTabs
            showSterseTab={session.isAdministrator}
            stersCount={sters.length}
          />
          <Button
            nativeButton={false}
            render={<Link href={`${PESTERI_CLUB_ADMIN_PATH}/nou`} />}
          >
            <PlusIcon />
            Adaugă
          </Button>
        </div>
      }
    >
      <AdminPageIntro
        title="Registru peșteri"
        icon={<MountainIcon className="size-5" aria-hidden />}
        description={
          <>
            {entries.length}{" "}
            {entries.length === 1 ? "intrare" : "intrări"} · listă internă a clubului
          </>
        }
      />

      {entries.length === 0 ? (
        <AdminBentoTile className="items-center py-16 text-center text-sm text-muted-foreground">
          Registrul este gol. Adaugă prima peșteră.
        </AdminBentoTile>
      ) : (
        <AdminBentoTile className="gap-0 overflow-hidden p-0 sm:p-0">
          <Table className="admin-bento-table">
            <TableHeader>
              <TableRow className="hover:bg-transparent">
                <TableHead className="h-11 px-5">Nume</TableHead>
                <TableHead className="w-28 px-5 text-right">
                  <span className="sr-only">Acțiuni</span>
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {entries.map((entry) => {
                const title = pesteraClubListTitle(entry);
                return (
                  <TableRow key={entry.id} className="hover:bg-muted/30">
                    <TableCell className="max-w-xl px-5 whitespace-normal">
                      <Link
                        href={`${PESTERI_CLUB_ADMIN_PATH}/${entry.id}`}
                        className="font-medium hover:underline"
                        title="Detalii și rapoarte"
                      >
                        {title}
                      </Link>
                    </TableCell>
                    <TableCell className="px-5 text-right">
                      <div className="flex items-center justify-end gap-1">
                        <Button
                          variant="ghost"
                          size="icon-sm"
                          aria-label={`Deschide ${title}`}
                          nativeButton={false}
                          render={<Link href={`${PESTERI_CLUB_ADMIN_PATH}/${entry.id}`} />}
                        >
                          <ExternalLinkIcon />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon-sm"
                          aria-label={`Editează ${title}`}
                          nativeButton={false}
                          render={
                            <Link href={`${PESTERI_CLUB_ADMIN_PATH}/${entry.id}/edit`} />
                          }
                        >
                          <PencilIcon />
                        </Button>
                        {canDelete ? (
                          <DeletePesteraClubButton id={entry.id} label={title} />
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
