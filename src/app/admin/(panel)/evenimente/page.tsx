import type { Metadata } from "next";
import Link from "next/link";
import {
  CalendarIcon,
  ExternalLinkIcon,
  MapPinIcon,
  PencilIcon,
  PlusIcon,
} from "lucide-react";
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
import { requireModeratorPanel } from "@/lib/admin/auth";
import {
  evenimentExcerpt,
  evenimentPublicPath,
  formatEvenimentInterval,
} from "@/lib/evenimente";
import { getEvenimenteEntriesAdmin } from "@/lib/evenimente-data";
import { getPaginaHero } from "@/lib/pagini-hero-data";
import { DeleteEvenimentButton } from "./DeleteEvenimentButton";
import { EvenimentPublicatToggle } from "./EvenimentPublicatToggle";
import { EvenimentePaginaVizibilitate } from "./EvenimentePaginaVizibilitate";

export const metadata: Metadata = { title: "Evenimente" };

export default async function AdminEvenimentePage() {
  await requireModeratorPanel();
  const [entries, paginaHero] = await Promise.all([
    getEvenimenteEntriesAdmin(),
    getPaginaHero("evenimente"),
  ]);

  return (
    <AdminShell
      section="evenimente"
      toolbar={
        <Button nativeButton={false} render={<Link href="/admin/evenimente/nou" />}>
          <PlusIcon />
          Adaugă eveniment
        </Button>
      }
    >
      <AdminPageIntro
        title="Evenimente"
        icon={<CalendarIcon className="size-5" aria-hidden />}
        description={
          <>
            {entries.length} {entries.length === 1 ? "eveniment" : "evenimente"} · apar în calendarul
            public
            {paginaHero.publica ? (
              <>
                {" "}
                · listă publică pe{" "}
                <Link
                  href="/evenimente"
                  target="_blank"
                  className="inline-flex items-center gap-1 underline underline-offset-4 hover:text-foreground"
                >
                  /evenimente
                  <ExternalLinkIcon className="size-3" />
                </Link>
              </>
            ) : (
              <> · pagina /evenimente este ascunsă pe site</>
            )}
          </>
        }
      />

      <EvenimentePaginaVizibilitate publica={paginaHero.publica} />

      {entries.length === 0 ? (
        <AdminBentoTile className="items-center py-16 text-center text-sm text-muted-foreground">
          Nu există încă evenimente. Adaugă primul eveniment.
        </AdminBentoTile>
      ) : (
        <AdminBentoTile className="gap-0 overflow-hidden p-0 sm:p-0">
          <Table className="admin-bento-table">
            <TableHeader>
              <TableRow className="hover:bg-transparent">
                <TableHead className="h-11 px-5">Când</TableHead>
                <TableHead className="px-5">Titlu</TableHead>
                <TableHead className="hidden px-5 md:table-cell">Locație</TableHead>
                <TableHead className="hidden px-3 text-center lg:table-cell">Publicat</TableHead>
                <TableHead className="w-28 px-5 text-right">
                  <span className="sr-only">Acțiuni</span>
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {entries.map((entry) => (
                <TableRow key={entry.id} className="hover:bg-muted/30">
                  <TableCell className="px-5 text-muted-foreground whitespace-normal tabular-nums">
                    {formatEvenimentInterval(entry)}
                  </TableCell>
                  <TableCell className="max-w-xl px-5 whitespace-normal">
                    <Link
                      href={`/admin/evenimente/${entry.id}`}
                      className="font-medium hover:underline"
                    >
                      {entry.titlu}
                    </Link>
                    <p className="mt-0.5 line-clamp-1 text-muted-foreground">
                      {evenimentExcerpt(entry, 100)}
                    </p>
                  </TableCell>
                  <TableCell className="hidden px-5 text-muted-foreground md:table-cell">
                    {entry.locatie ? (
                      <span className="inline-flex items-center gap-1.5">
                        <MapPinIcon className="size-3.5 shrink-0" aria-hidden />
                        {entry.locatie}
                      </span>
                    ) : null}
                  </TableCell>
                  <TableCell className="hidden px-3 py-4 text-center lg:table-cell">
                    <div className="flex justify-center">
                      <EvenimentPublicatToggle
                        id={entry.id}
                        titlu={entry.titlu}
                        publicat={entry.publicat}
                      />
                    </div>
                  </TableCell>
                  <TableCell className="px-5 text-right">
                    <div className="flex items-center justify-end gap-1">
                      {entry.publicat ? (
                        <Button
                          variant="ghost"
                          size="icon-sm"
                          aria-label={`Vezi pe site: ${entry.titlu}`}
                          nativeButton={false}
                          render={
                            <a
                              href={evenimentPublicPath(entry)}
                              target="_blank"
                              rel="noreferrer"
                            />
                          }
                        >
                          <ExternalLinkIcon />
                        </Button>
                      ) : null}
                      <Button
                        variant="ghost"
                        size="icon-sm"
                        aria-label={`Editează ${entry.titlu}`}
                        nativeButton={false}
                        render={<Link href={`/admin/evenimente/${entry.id}`} />}
                      >
                        <PencilIcon />
                      </Button>
                      <DeleteEvenimentButton id={entry.id} label={entry.titlu} />
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </AdminBentoTile>
      )}
    </AdminShell>
  );
}
