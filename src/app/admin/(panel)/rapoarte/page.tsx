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
  raportTuraNumeList,
  raportTuraListTitle,
  raportTuraPerioadaLabel,
  RAPOARTE_TURA_ADMIN_PATH,
} from "@/lib/rapoarte-tura";
import { getPesteriClubMapForRapoarte } from "@/lib/rapoarte-tura-pesteri-club-data";
import { PESTERI_CLUB_ADMIN_PATH } from "@/lib/pesteri-club";
import { getRapoarteTuraEntries, getRapoarteTuraSterse } from "@/lib/rapoarte-tura-data";
import { Badge } from "@/components/admin-ui/badge";
import { DeleteRaportTuraButton } from "./DeleteRaportTuraButton";
import { RapoarteTuraTabs } from "./RapoarteTuraTabs";

export const metadata: Metadata = { title: "Rapoarte de tură" };

export default async function AdminRapoartePage() {
  const session = await requireAdmin();
  const entries = await getRapoarteTuraEntries();
  const [sters, pesteriByRaport] = await Promise.all([
    session.isAdministrator ? getRapoarteTuraSterse() : Promise.resolve([]),
    getPesteriClubMapForRapoarte(entries.map((e) => e.id)),
  ]);

  return (
    <AdminShell
      toolbar={
        <div className="flex w-full flex-wrap items-center justify-between gap-x-4 gap-y-2">
          <RapoarteTuraTabs
            showSterseTab={session.isAdministrator}
            stersCount={sters.length}
          />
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
                <TableHead className="h-11 min-w-[8rem] px-5">Nume</TableHead>
                <TableHead className="px-5">Data / perioada</TableHead>
                <TableHead className="px-5">Locul</TableHead>
                <TableHead className="hidden min-w-[10rem] px-5 lg:table-cell">Peșteri</TableHead>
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
                const detailHref = `${RAPOARTE_TURA_ADMIN_PATH}/${entry.id}`;
                const editHref = `${detailHref}/edit`;
                const imageCount =
                  entry.galerie.length + (entry.imagine_coperta ? 1 : 0);
                const pesteri = pesteriByRaport.get(entry.id) ?? [];

                return (
                  <TableRow key={entry.id} className="hover:bg-muted/30">
                    <TableCell className="max-w-xs px-5 whitespace-normal">
                      <Link
                        href={detailHref}
                        className="line-clamp-2 font-medium hover:underline"
                      >
                        {raportTuraNumeList(entry)}
                      </Link>
                    </TableCell>
                    <TableCell className="px-5 text-muted-foreground whitespace-normal">
                      <Link href={detailHref} className="hover:underline">
                        {raportTuraPerioadaLabel(entry)}
                      </Link>
                    </TableCell>
                    <TableCell className="max-w-xl px-5 whitespace-normal">
                      <Link href={detailHref} className="font-medium hover:underline">
                        {entry.locul}
                      </Link>
                    </TableCell>
                    <TableCell className="hidden max-w-xs px-5 whitespace-normal lg:table-cell">
                      {pesteri.length === 0 ? (
                        <span className="text-muted-foreground">—</span>
                      ) : (
                        <ul className="flex flex-wrap gap-1.5">
                          {pesteri.map((pestera) => (
                            <li key={pestera.id}>
                              <Link href={`${PESTERI_CLUB_ADMIN_PATH}/${pestera.id}`}>
                                <Badge
                                  variant="secondary"
                                  className="max-w-[12rem] truncate rounded-full font-normal hover:bg-secondary/80"
                                >
                                  {pestera.nume}
                                </Badge>
                              </Link>
                            </li>
                          ))}
                        </ul>
                      )}
                    </TableCell>
                    <TableCell className="hidden px-5 md:table-cell text-muted-foreground">
                      {entry.intocmit}
                    </TableCell>
                    <TableCell className="hidden px-5 text-right text-muted-foreground lg:table-cell">
                      {imageCount > 0 ? (
                        <Link
                          href={detailHref}
                          className="inline-flex items-center gap-1 tabular-nums hover:text-foreground"
                          title="Imagini (copertă + galerie)"
                        >
                          <ImagesIcon className="size-3.5" aria-hidden />
                          {imageCount}
                        </Link>
                      ) : null}
                    </TableCell>
                    <TableCell className="px-5 text-right">
                      <div className="flex items-center justify-end gap-1">
                        <Button
                          variant="ghost"
                          size="icon-sm"
                          aria-label={`Editează ${title}`}
                          nativeButton={false}
                          render={<Link href={editHref} />}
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
