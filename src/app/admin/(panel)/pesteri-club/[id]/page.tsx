import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeftIcon,
  DownloadIcon,
  ExternalLinkIcon,
  FileTextIcon,
  PencilIcon,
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
import { requireAdmin } from "@/lib/admin/auth";
import {
  raportTuraNumeList,
  raportTuraPerioadaLabel,
  RAPOARTE_TURA_ADMIN_PATH,
  type RaportTuraEntry,
} from "@/lib/rapoarte-tura";
import {
  getPesteriClubMapForRapoarte,
  getRapoarteForPesteraClub,
  type PesteraClubLinkSummary,
} from "@/lib/rapoarte-tura-pesteri-club-data";
import {
  pesteraClubFisaDownloadFilename,
  pesteraClubFisaDownloadHref,
} from "@/lib/pesteri-club-fisa-download";
import { isPesteraClubFisaPdf, pesteraClubFisaEchipareUrls } from "@/lib/pesteri-club-fisa";
import {
  pesteraClubHasLocation,
  pesteraClubLocationView,
} from "@/lib/pesteri-club-maps";
import {
  pesteraClubListTitle,
  PESTERI_CLUB_ADMIN_PATH,
  type PesteraClubEntry,
} from "@/lib/pesteri-club";
import { getPesteraClubEntryById } from "@/lib/pesteri-club-data";

const mobileInlineLabelClassName = "font-medium text-muted-foreground";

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
  const pesteriByRaport =
    rapoarte.length > 0
      ? await getPesteriClubMapForRapoarte(rapoarte.map((raport) => raport.id))
      : new Map<number, PesteraClubLinkSummary[]>();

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

      <div className="flex flex-col gap-6">
        <PesteraClubMetaSection entry={entry} />
        <PesteraClubRapoarteSection rapoarte={rapoarte} pesteriByRaport={pesteriByRaport} />
      </div>
    </AdminShell>
  );
}

function PesteraClubMetaSection({ entry }: { entry: PesteraClubEntry }) {
  const fisaUrls = pesteraClubFisaEchipareUrls(entry.fisa_echipare);
  const hasFisa = fisaUrls.length > 0;
  const hasLocation = pesteraClubHasLocation(entry);
  const location = pesteraClubLocationView(entry);

  if (!hasFisa && !hasLocation) {
    return null;
  }

  return (
    <AdminBentoTile className="mb-6 gap-0 p-4 sm:p-6">
      <dl className="space-y-8">
        {hasLocation ? (
          <div>
            <dt className="text-xs font-semibold uppercase tracking-[0.12em] text-muted-foreground">
              Locație
            </dt>
            <dd className="mt-1.5 space-y-3 text-sm">
              {location.lat != null && location.lng != null ? (
                <p className="tabular-nums text-muted-foreground">
                  {location.lat}, {location.lng}
                </p>
              ) : null}
              {location.openUrl ? (
                <a
                  href={location.openUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 font-medium text-primary underline-offset-4 hover:underline"
                >
                  Deschide în Google Maps
                  <ExternalLinkIcon className="size-3.5" />
                </a>
              ) : null}
              {location.embedUrl ? (
                <div className="w-full overflow-hidden rounded-md border bg-muted">
                  <iframe
                    title="Previzualizare Google Maps"
                    src={location.embedUrl}
                    className="aspect-[14/3] w-full border-0"
                    loading="lazy"
                    referrerPolicy="no-referrer-when-downgrade"
                    allowFullScreen
                  />
                </div>
              ) : null}
            </dd>
          </div>
        ) : null}

        {hasFisa ? (
          <div>
            <dt className="text-xs font-semibold uppercase tracking-[0.12em] text-muted-foreground">
              Fișă de echipare
            </dt>
            <dd className="mt-1.5">
              <ul
                className={
                  fisaUrls.length === 1
                    ? "grid grid-cols-1 gap-3"
                    : "grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3"
                }
              >
                {fisaUrls.map((fisaUrl, index) => {
                  const downloadHref = pesteraClubFisaDownloadHref(fisaUrl);
                  const downloadName = pesteraClubFisaDownloadFilename(fisaUrl, index);
                  return (
                    <li key={fisaUrl} className="overflow-hidden rounded-md border bg-muted">
                      {isPesteraClubFisaPdf(fisaUrl) ? (
                        <div className="flex aspect-[4/3] flex-col items-center justify-center gap-2 px-2 py-4">
                          <FileTextIcon className="size-8 text-muted-foreground" />
                          <span className="text-sm font-medium">PDF {index + 1}</span>
                        </div>
                      ) : (
                        <a
                          href={fisaUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="block"
                        >
                          {/* eslint-disable-next-line @next/next/no-img-element -- previzualizare admin */}
                          <img
                            src={fisaUrl}
                            alt={`Fișă de echipare ${index + 1}`}
                            className={
                              fisaUrls.length === 1
                                ? "max-h-[min(32rem,70vh)] w-full object-contain"
                                : "aspect-[4/3] w-full object-contain"
                            }
                          />
                        </a>
                      )}
                      <div className="border-t border-border/60 bg-background/80 px-3 py-2">
                        <Button
                          variant="outline"
                          size="sm"
                          nativeButton={false}
                          render={
                            <a
                              href={downloadHref}
                              download={downloadName}
                            />
                          }
                        >
                          <DownloadIcon />
                          Descarcă
                        </Button>
                      </div>
                    </li>
                  );
                })}
              </ul>
            </dd>
          </div>
        ) : null}
      </dl>
    </AdminBentoTile>
  );
}

function RaportPesteriLinks({ pesteri }: { pesteri: PesteraClubLinkSummary[] }) {
  if (pesteri.length === 0) {
    return <span className="text-muted-foreground">—</span>;
  }

  return (
    <span className="inline text-foreground">
      {pesteri.map((pestera, index) => (
        <span key={pestera.id}>
          {index > 0 ? ", " : null}
          <Link
            href={`${PESTERI_CLUB_ADMIN_PATH}/${pestera.id}`}
            className="font-medium text-primary underline decoration-primary/35 underline-offset-[3px] transition-colors hover:decoration-primary"
          >
            {pestera.nume}
          </Link>
        </span>
      ))}
    </span>
  );
}

function PesteraClubRapoarteSection({
  rapoarte,
  pesteriByRaport,
}: {
  rapoarte: RaportTuraEntry[];
  pesteriByRaport: Map<number, PesteraClubLinkSummary[]>;
}) {
  return (
    <AdminBentoTile className="gap-0 overflow-hidden p-0 sm:p-0">
      <div className="border-b border-border/60 px-4 py-3 sm:px-5 sm:py-4">
        <h2 className="text-xs font-semibold uppercase tracking-[0.12em] text-muted-foreground">
          Rapoarte de tură
        </h2>
        <p className="mt-0.5 text-sm text-muted-foreground">
          {rapoarte.length}{" "}
          {rapoarte.length === 1 ? "raport asociat" : "rapoarte asociate"} cu această peșteră.
        </p>
      </div>

      {rapoarte.length === 0 ? (
        <p className="px-4 py-5 text-sm text-muted-foreground sm:px-5">
          Niciun raport nu menționează încă această peșteră. Le legi din formularul raportului.
        </p>
      ) : (
        <>
          <ul className="divide-y divide-border/60 md:hidden">
            {rapoarte.map((raport) => {
              const pesteri = pesteriByRaport.get(raport.id) ?? [];
              return (
                <li key={raport.id} className="px-4 py-3 sm:px-5">
                  <Link
                    href={`${RAPOARTE_TURA_ADMIN_PATH}/${raport.id}`}
                    className="font-medium leading-snug hover:underline"
                  >
                    {raportTuraNumeList(raport)}
                  </Link>
                  <div className="mt-1.5 space-y-0.5 text-sm text-muted-foreground">
                    <p>
                      <span className={mobileInlineLabelClassName}>Data: </span>
                      <span className="tabular-nums text-foreground">
                        {raportTuraPerioadaLabel(raport)}
                      </span>
                    </p>
                    <p className="min-w-0">
                      <span className={mobileInlineLabelClassName}>Peșteră: </span>
                      <RaportPesteriLinks pesteri={pesteri} />
                    </p>
                  </div>
                </li>
              );
            })}
          </ul>

          <Table className="admin-bento-table hidden md:table">
            <TableHeader>
              <TableRow className="hover:bg-transparent">
                <TableHead className="h-11 px-5">Nume</TableHead>
                <TableHead className="px-5">Data / perioada</TableHead>
                <TableHead className="px-5">Peșteră</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {rapoarte.map((raport) => {
                const pesteri = pesteriByRaport.get(raport.id) ?? [];
                return (
                  <TableRow key={raport.id} className="hover:bg-muted/30">
                    <TableCell className="max-w-xs px-5 whitespace-normal">
                      <Link
                        href={`${RAPOARTE_TURA_ADMIN_PATH}/${raport.id}`}
                        className="font-medium hover:underline"
                      >
                        {raportTuraNumeList(raport)}
                      </Link>
                    </TableCell>
                    <TableCell className="px-5 tabular-nums whitespace-normal text-muted-foreground">
                      {raportTuraPerioadaLabel(raport)}
                    </TableCell>
                    <TableCell className="max-w-md px-5 whitespace-normal">
                      <RaportPesteriLinks pesteri={pesteri} />
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </>
      )}
    </AdminBentoTile>
  );
}
