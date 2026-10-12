import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeftIcon, PencilIcon } from "lucide-react";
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
  raportTuraPerioadaLabel,
  RAPOARTE_TURA_ADMIN_PATH,
} from "@/lib/rapoarte-tura";
import { getRapoarteForPesteraClub } from "@/lib/rapoarte-tura-pesteri-club-data";
import { pesteraClubListTitle, PESTERI_CLUB_ADMIN_PATH } from "@/lib/pesteri-club";
import { getPesteraClubEntryById } from "@/lib/pesteri-club-data";

function parseId(raw: string) {
  const id = Number(raw);
  return Number.isInteger(id) && id > 0 ? id : null;
}

export async function generateMetadata({
  params,
}: PageProps<"/admin/pesteri-club/[id]">): Promise<Metadata> {
  const { id } = await params;
  const parsed = parseId(id);
  if (!parsed) {
    return { title: "Registru peșteri" };
  }
  const entry = await getPesteraClubEntryById(parsed);
  return { title: entry ? pesteraClubListTitle(entry) : "Registru peșteri" };
}

export default async function PesteraClubDetailPage({
  params,
}: PageProps<"/admin/pesteri-club/[id]">) {
  await requireAdmin();
  const { id: rawId } = await params;
  const id = parseId(rawId);
  if (!id) {
    notFound();
  }

  const entry = await getPesteraClubEntryById(id);
  if (!entry) {
    notFound();
  }

  const title = pesteraClubListTitle(entry);
  const editHref = `${PESTERI_CLUB_ADMIN_PATH}/${id}/edit`;
  const rapoarte = await getRapoarteForPesteraClub(id);

  return (
    <AdminShell
      toolbarStart={
        <Button
          variant="outline"
          nativeButton={false}
          render={<Link href={PESTERI_CLUB_ADMIN_PATH} />}
        >
          <ArrowLeftIcon />
          Înapoi
        </Button>
      }
    >
      <AdminPageIntro
        title={title}
        description="Registru intern — rapoartele de tură asociate apar mai jos."
        actions={
          <Button nativeButton={false} render={<Link href={editHref} />}>
            <PencilIcon />
            Editează
          </Button>
        }
      />

      <AdminBentoTile className="gap-4 p-6 sm:p-8">
        <div>
          <h2 className="text-xs font-semibold uppercase tracking-[0.12em] text-muted-foreground">
            Rapoarte de tură
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            {rapoarte.length}{" "}
            {rapoarte.length === 1 ? "raport asociat" : "rapoarte asociate"} cu această peșteră.
          </p>
        </div>

        {rapoarte.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            Niciun raport nu menționează încă această peșteră. Le legi din formularul raportului.
          </p>
        ) : (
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
                      <Link
                        href={`${RAPOARTE_TURA_ADMIN_PATH}/${raport.id}`}
                        className="font-medium hover:underline"
                      >
                        {raportTuraNumeList(raport)}
                      </Link>
                    </TableCell>
                    <TableCell className="px-5 text-muted-foreground tabular-nums">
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
        )}
      </AdminBentoTile>
    </AdminShell>
  );
}
