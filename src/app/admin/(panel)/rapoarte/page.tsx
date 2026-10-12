import type { Metadata } from "next";
import Link from "next/link";
import { ImagesIcon, PencilIcon, PlusIcon } from "lucide-react";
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
  raportTuraExcerpt,
  raportTuraListTitle,
  raportTuraPerioadaLabel,
  RAPOARTE_TURA_ADMIN_PATH,
} from "@/lib/rapoarte-tura";
import { getRapoarteTuraEntries, getRapoarteTuraSterse } from "@/lib/rapoarte-tura-data";
import { DeleteRaportTuraButton } from "./DeleteRaportTuraButton";
import { RapoarteTuraTabs } from "./RapoarteTuraTabs";

export const metadata: Metadata = { title: "Rapoarte de tură" };

export default async function AdminRapoartePage() {
  await requireAdmin();
  const [entries, sters] = await Promise.all([
    getRapoarteTuraEntries(),
    getRapoarteTuraSterse(),
  ]);

  return (
    <AdminShell
      toolbar={
        <div className="flex w-full flex-wrap items-center justify-between gap-x-4 gap-y-2">
          <RapoarteTuraTabs stersCount={sters.length} />
          <Button nativeButton={false} render={<Link href={`${RAPOARTE_TURA_ADMIN_PATH}/nou`} />}>
            <PlusIcon />
            Adaugă raport
          </Button>
        </div>
      }
    >
      <AdminPageIntro
        title="Rapoarte de tură"
        description={
          <>
            {entries.length}{" "}
            {entries.length === 1 ? "raport" : "rapoarte"} · acces doar în admin
          </>
        }
      />

      {entries.length === 0 ? (
        <AdminBentoTile className="items-center py-16 text-center text-sm text-muted-foreground">
          Nu există încă rapoarte. Adaugă primul raport de tură.
        </AdminBentoTile>
      ) : (
        <AdminBentoTile className="gap-0 overflow-hidden p-0 sm:p-0">
          <Table className="admin-bento-table">
            <TableHeader>
              <TableRow className="hover:bg-transparent">
                <TableHead className="h-11 w-20 px-5">Nr.</TableHead>
                <TableHead className="px-5">Data / perioada</TableHead>
                <TableHead className="px-5">Locul</TableHead>
                <TableHead className="hidden px-5 md:table-cell">Întocmit</TableHead>
                <TableHead className="hidden px-5 text-right lg:table-cell">
                  <span className="sr-only">Imagini</span>
                </TableHead>
                <TableHead className="w-28 px-5 text-right">
                  <span className="sr-only">Acțiuni</span>
                </TableHead>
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
                      <Link
                        href={`${RAPOARTE_TURA_ADMIN_PATH}/${entry.id}`}
                        className="font-medium hover:underline"
                      >
                        {entry.locul}
                      </Link>
                      <p className="mt-0.5 line-clamp-1 text-muted-foreground">
                        {raportTuraExcerpt(entry, 100)}
                      </p>
                    </TableCell>
                    <TableCell className="hidden px-5 md:table-cell text-muted-foreground">
                      {entry.intocmit}
                    </TableCell>
                    <TableCell className="hidden px-5 text-right text-muted-foreground lg:table-cell">
                      {entry.galerie.length > 0 || entry.imagine_coperta ? (
                        <span
                          className="inline-flex items-center gap-1 tabular-nums"
                          title="Imagini (copertă + galerie)"
                        >
                          <ImagesIcon className="size-3.5" aria-hidden />
                          {entry.galerie.length + (entry.imagine_coperta ? 1 : 0)}
                        </span>
                      ) : null}
                    </TableCell>
                    <TableCell className="px-5 text-right">
                      <div className="flex items-center justify-end gap-1">
                        <Button
                          variant="ghost"
                          size="icon-sm"
                          aria-label={`Editează ${title}`}
                          nativeButton={false}
                          render={<Link href={`${RAPOARTE_TURA_ADMIN_PATH}/${entry.id}`} />}
                        >
                          <PencilIcon />
                        </Button>
                        <DeleteRaportTuraButton id={entry.id} label={title} />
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
