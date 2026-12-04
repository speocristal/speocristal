import type { ReactNode } from "react";
import Link from "next/link";
import { CalendarDaysIcon, MapPinIcon } from "lucide-react";
import { AdminBentoTile } from "@/app/admin/_components/AdminBentoTile";
import type { PesteraClubLinkSummary } from "@/lib/rapoarte-tura-pesteri-club-data";
import { PESTERI_CLUB_ADMIN_PATH } from "@/lib/pesteri-club";
import { NoutateGalerie } from "@/app/noutati/NoutateGalerie";
import { NoutateVideoGalerie } from "@/app/noutati/NoutateVideoGalerie";
import { galerieVideoFromDb } from "@/lib/galerie-video";
import { isEmptyNoutateHtml } from "@/lib/noutati-html";
import type { RaportTuraCompletareRow } from "@/lib/rapoarte-tura-completari-data";
import { filterCompletariNotFromIntocmit } from "@/lib/rapoarte-tura-completari-display";
import {
  findMembruProfileByName,
  findMembruProfileByUserId,
  type MembruProfileLookups,
} from "@/lib/member/profile-lookup";
import { normalizeParticipantKey, parseParticipantNames } from "@/lib/member/picker";
import {
  raportTuraCompletareGalerieUrls,
  raportTuraGalerieUrls,
  raportTuraListTitle,
  raportTuraPerioadaLabel,
  raportTuraUltimaModificareLabel,
  raportTuraDriveUrl,
  type RaportTuraEntry,
} from "@/lib/rapoarte-tura";
import { cn } from "@/lib/utils";
import { RaportMembruInline } from "./RaportMembruInline";
import { RaportTuraCompletareManageButtons } from "./RaportTuraCompletareManageButtons";
import { RaportTuraDriveLinkButton } from "./RaportTuraDriveLinkButton";

type RaportTuraDetailProps = {
  entry: RaportTuraEntry;
  pesteriClub?: PesteraClubLinkSummary[];
  completari?: RaportTuraCompletareRow[];
  membriLookups: MembruProfileLookups;
  viewerUserId?: string | null;
  completareRevalidatePath?: string;
  canAddCompletare?: boolean;
  membruProfileHref: (membruId: string) => string;
  pesteraLinkBase?: string;
  /** Dacă lipsește, numele fără profil activ nu sunt link (ex. panou membru). */
  inactiveMembruProfileHref?: (name: string) => string;
};

function resolveMembruProfile(
  lookups: MembruProfileLookups,
  opts: { name: string; userId?: string | null },
) {
  if (opts.userId) {
    const byUser = findMembruProfileByUserId(opts.userId, lookups);
    if (byUser) {
      return byUser;
    }
  }
  return findMembruProfileByName(opts.name, lookups);
}

function ReportTextSection({ label, value }: { label: string; value: string | null | undefined }) {
  const trimmed = value?.trim() ?? "";
  if (!trimmed) {
    return null;
  }

  return (
    <section className="border-t border-border/60 pt-6">
      <h2 className="text-xs font-semibold uppercase tracking-[0.12em] text-muted-foreground">
        {label}
      </h2>
      <p className="mt-3 whitespace-pre-wrap text-sm leading-7 text-foreground sm:text-base">
        {trimmed}
      </p>
    </section>
  );
}

const detailLabelClassName =
  "text-xs font-semibold uppercase tracking-[0.12em] text-muted-foreground";

function DetailField({
  label,
  className,
  children,
  hideMobileLabel = false,
  hideOnMobile = false,
}: {
  label: string;
  className?: string;
  children: ReactNode;
  hideMobileLabel?: boolean;
  /** Ascunde rândul pe mobil (ex. câmp afișat combinat în altă parte). */
  hideOnMobile?: boolean;
}) {
  return (
    <div className={cn("min-w-0", className)}>
      {hideOnMobile ? null : hideMobileLabel ? (
        <div className="w-full text-sm leading-snug sm:hidden">{children}</div>
      ) : (
        <div className="flex flex-wrap items-baseline gap-x-1.5 text-sm leading-snug sm:hidden">
          <span className="shrink-0 font-medium text-muted-foreground">{label}:</span>
          <div className="min-w-0 break-words">{children}</div>
        </div>
      )}
      <div className="hidden sm:block">
        <dt className={detailLabelClassName}>{label}</dt>
        <dd className="mt-2 whitespace-pre-wrap break-words text-sm leading-7 sm:text-base">{children}</dd>
      </div>
    </div>
  );
}

function EmptyValue() {
  return <span className="text-muted-foreground">—</span>;
}

function membruLinksForRaportName(
  name: string,
  profile: ReturnType<typeof findMembruProfileByName>,
  membruProfileHref: (membruId: string) => string,
  inactiveMembruProfileHref?: (name: string) => string,
) {
  const key = normalizeParticipantKey(name);
  return {
    profile,
    profileHref: profile ? membruProfileHref(profile.id) : null,
    inactiveProfileHref:
      !profile && inactiveMembruProfileHref && key.length >= 2
        ? inactiveMembruProfileHref(name)
        : null,
  };
}

export function RaportTuraDetail({
  entry,
  pesteriClub = [],
  completari = [],
  membriLookups,
  viewerUserId,
  completareRevalidatePath,
  canAddCompletare = false,
  membruProfileHref,
  pesteraLinkBase = PESTERI_CLUB_ADMIN_PATH,
  inactiveMembruProfileHref,
}: RaportTuraDetailProps) {
  const galerieUrls = raportTuraGalerieUrls(entry);
  const galerieVideo = galerieVideoFromDb(entry.videouri_youtube);
  const driveUrl = raportTuraDriveUrl(entry);
  const completariAltii = filterCompletariNotFromIntocmit(
    entry.intocmit,
    completari,
    membriLookups,
  );
  const completariVizibile = completariAltii.filter((c) => {
    const hasText = !isEmptyNoutateHtml(c.completare);
    const hasGalerie = raportTuraCompletareGalerieUrls(c).length > 0;
    return hasText || hasGalerie;
  });
  const participantNames = parseParticipantNames(entry.participanti ?? "");
  const intocmitProfile = resolveMembruProfile(membriLookups, { name: entry.intocmit });
  const hasDescriere =
    Boolean(entry.activitati_derulate?.trim()) &&
    !isEmptyNoutateHtml(entry.activitati_derulate ?? "");
  const title = raportTuraListTitle(entry);

  return (
    <div className="raport-detail space-y-5">
    <AdminBentoTile className="raport-detail-card gap-5 p-5 sm:p-7">
      <h2 className="text-base font-semibold tracking-tight">Detaliile turei</h2>
      <dl className="space-y-2 sm:grid sm:grid-cols-2 sm:gap-x-8 sm:gap-y-5 sm:space-y-0">
        <DetailField label="Perioada">
          <span className="inline-flex items-center gap-2 font-medium tabular-nums"><CalendarDaysIcon className="size-4 text-primary" aria-hidden />{raportTuraPerioadaLabel(entry)}</span>
        </DetailField>

        <DetailField label="Peșteri">
          {pesteriClub.length === 0 ? (
            <EmptyValue />
          ) : (
            <ul className="flex flex-wrap gap-2">
              {pesteriClub.map((pestera) => (
                <li key={pestera.id}>
                  <Link
                    href={`${pesteraLinkBase}/${pestera.id}`}
                    className="inline-flex rounded-lg border border-primary/10 bg-primary/5 px-2.5 py-1 text-sm font-medium text-primary underline-offset-4 transition-colors hover:bg-primary/10 hover:underline"
                  >
                    {pestera.nume}
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </DetailField>

        <DetailField label="Scopul">{entry.scopul?.trim() || <EmptyValue />}</DetailField>

        <DetailField label="Locul"><span className="flex items-start gap-2"><MapPinIcon className="mt-1 size-4 shrink-0 text-muted-foreground" aria-hidden /><span>{entry.locul?.trim() || <EmptyValue />}</span></span></DetailField>
      </dl>

    </AdminBentoTile>

    <AdminBentoTile className="raport-detail-card gap-0 p-5 sm:p-7">
      <h2 className="mb-5 text-base font-semibold tracking-tight">Echipa turei</h2>
      <dl className="grid gap-5 sm:grid-cols-2">
        <DetailField label="Întocmit">
          <RaportMembruInline
            displayName={entry.intocmit}
            {...membruLinksForRaportName(
              entry.intocmit,
              intocmitProfile,
              membruProfileHref,
              inactiveMembruProfileHref,
            )}
          />
        </DetailField>

        {completariAltii.length > 0 ? (
          <DetailField label="Completări" className="sm:col-span-1">
            <div className="flex flex-wrap gap-x-4 gap-y-2">
              {completariAltii.map((c) => {
                const name = c.autor.trim();
                const profile = resolveMembruProfile(membriLookups, {
                  name,
                  userId: c.user_id,
                });
                return (
                  <RaportMembruInline
                    key={c.id}
                    displayName={name}
                    {...membruLinksForRaportName(
                      name,
                      profile,
                      membruProfileHref,
                      inactiveMembruProfileHref,
                    )}
                  />
                );
              })}
            </div>
          </DetailField>
        ) : null}
      </dl>


        {participantNames.length > 0 ? (
          <section className="mt-5 border-t border-border/60 pt-5">
            <h2 className={cn(detailLabelClassName, "hidden sm:block")}>Participanți <span className="ml-1 tabular-nums">({participantNames.length})</span></h2>
            <div className="text-sm sm:hidden">
              <span className="font-medium text-muted-foreground">Participanți: </span>
            </div>
            <ul className="mt-3 grid gap-2 text-sm sm:grid-cols-2 xl:grid-cols-3">
              {participantNames.map((name, index) => {
                const profile = findMembruProfileByName(name, membriLookups);
                return (
                  <li key={`${index}-${name}`} className="overflow-hidden rounded-xl border border-border/50 bg-muted/25">
                    <RaportMembruInline
                      displayName={name}
                      fillCard
                      className="px-3 py-2.5 hover:bg-muted/50"
                      {...membruLinksForRaportName(
                        name,
                        profile,
                        membruProfileHref,
                        inactiveMembruProfileHref,
                      )}
                    />
                  </li>
                );
              })}
            </ul>
          </section>
        ) : null}

    </AdminBentoTile>

    <AdminBentoTile className="raport-detail-card gap-0 p-5 sm:p-8">
      <div className="raport-reading w-full space-y-7 [&>section:first-child]:border-t-0 [&>section:first-child]:pt-0">
        {hasDescriere ? (
          <section className="border-t border-border/60 pt-6">
            <h2 className="text-xs font-semibold uppercase tracking-[0.12em] text-muted-foreground">
              Descriere tură
            </h2>
            <div
              className="articol-continut mt-3 text-sm leading-7 sm:text-base"
              dangerouslySetInnerHTML={{ __html: entry.activitati_derulate ?? "" }}
            />
          </section>
        ) : null}

        {completariVizibile.map((c) => {
          const autor = c.autor.trim();
          const profile = resolveMembruProfile(membriLookups, {
            name: autor,
            userId: c.user_id,
          });
          const completareGalerie = raportTuraCompletareGalerieUrls(c);
          const hasText = !isEmptyNoutateHtml(c.completare);
          const isOwnCompletare =
            Boolean(viewerUserId?.trim()) && c.user_id === viewerUserId?.trim();
          const manageRevalidatePath =
            isOwnCompletare && completareRevalidatePath ? completareRevalidatePath : undefined;

          return (
            <section key={c.id} className="border-t border-border/60 pt-6">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <h2 className="text-xs font-semibold uppercase tracking-[0.12em] text-muted-foreground">
                  Completare
                </h2>
                {manageRevalidatePath ? (
                  <RaportTuraCompletareManageButtons
                    raportId={entry.id}
                    revalidatePath={manageRevalidatePath}
                    defaultValue={c.completare}
                    defaultGalerie={completareGalerie}
                    hasUserCompletare
                    canAddCompletare={canAddCompletare}
                    formKey={`${entry.id}:${c.updated_at}:${c.user_id}`}
                  />
                ) : null}
              </div>
              <div className="mt-3">
                <RaportMembruInline
                  displayName={autor}
                  className="font-medium text-foreground"
                  {...membruLinksForRaportName(
                    autor,
                    profile,
                    membruProfileHref,
                    inactiveMembruProfileHref,
                  )}
                />
              </div>
              {hasText ? (
                <div
                  className="articol-continut mt-3 text-sm leading-7 sm:text-base"
                  dangerouslySetInnerHTML={{ __html: c.completare }}
                />
              ) : null}
              {completareGalerie.length > 0 ? (
                <div className={hasText ? "mt-4" : "mt-3"}>
                  <NoutateGalerie
                    urls={completareGalerie}
                    titlu={`${title} — completare ${autor}`}
                    layout="mosaic"
                    showTitle={false}
                    compact
                  />
                </div>
              ) : null}
            </section>
          );
        })}

        <ReportTextSection label="Activități viitoare necesare" value={entry.activitati_viitoare} />
        <ReportTextSection
          label="Loc de cazare / campare / parcare"
          value={entry.loc_cazare}
        />
        <ReportTextSection label="Echipament utilizat" value={entry.echipament_utilizat} />
        <ReportTextSection
          label="Echipament suplimentar pentru activități viitoare"
          value={entry.echipament_viitor}
        />
        <ReportTextSection
          label="Echipament lăsat în peșteră"
          value={entry.echipament_lasat_in_pestera}
        />

        {entry.fisa_echipare?.trim() ? (
          <section className="border-t border-border/60 pt-6">
            <h2 className="text-xs font-semibold uppercase tracking-[0.12em] text-muted-foreground">
              Fișă de echipare
            </h2>
            <div className="mt-3 max-w-xl overflow-hidden rounded-md border bg-muted">
              {/* eslint-disable-next-line @next/next/no-img-element -- admin previzualizare */}
              <img
                src={entry.fisa_echipare}
                alt="Fișă de echipare"
                className="h-auto w-full object-contain"
              />
            </div>
          </section>
        ) : null}

        {galerieUrls.length > 0 || driveUrl ? (
          <section className="border-t border-border/60 pt-8">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-xs font-semibold uppercase tracking-[0.12em] text-muted-foreground">
                Galerie foto
              </h2>
              <RaportTuraDriveLinkButton entry={entry} />
            </div>
            {galerieUrls.length > 0 ? (
              <NoutateGalerie
                urls={galerieUrls}
                titlu={title}
                layout="mosaic"
                showTitle={false}
                compact
              />
            ) : null}
          </section>
        ) : null}

        {(entry.galerie_sedinta?.length ?? 0) > 0 ? (
          <section className="border-t border-border/60 pt-8">
            <h2 className="mb-4 text-xs font-semibold uppercase tracking-[0.12em] text-muted-foreground">
              Raport ședință
            </h2>
            <NoutateGalerie
              urls={entry.galerie_sedinta}
              titlu={`${title} — ședință`}
              layout="mosaic"
              showTitle={false}
              compact
            />
          </section>
        ) : null}

        {galerieVideo.length > 0 ? (
          <section className="border-t border-border/60 pt-8">
            <h2 className="mb-4 text-xs font-semibold uppercase tracking-[0.12em] text-muted-foreground">
              Galerie video
            </h2>
            <NoutateVideoGalerie
              videos={galerieVideo}
              titlu={title}
              showTitle={false}
              className="mt-0"
            />
          </section>
        ) : null}
      </div>

      <p className="mt-8 w-full border-t border-border/60 pt-5 text-xs text-muted-foreground">
        Ultima modificare: {raportTuraUltimaModificareLabel(entry.updated_at)}
      </p>
    </AdminBentoTile>
    </div>
  );
}
