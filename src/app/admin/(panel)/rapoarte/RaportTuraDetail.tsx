import type { ReactNode } from "react";
import Link from "next/link";
import { AdminBentoTile } from "@/app/admin/_components/AdminBentoTile";
import type { PesteraClubLinkSummary } from "@/lib/rapoarte-tura-pesteri-club-data";
import { PESTERI_CLUB_ADMIN_PATH } from "@/lib/pesteri-club";
import { NoutateGalerie } from "@/app/noutati/NoutateGalerie";
import { isEmptyNoutateHtml } from "@/lib/noutati-html";
import type { RaportTuraCompletareRow } from "@/lib/rapoarte-tura-completari-data";
import { filterCompletariNotFromIntocmit } from "@/lib/rapoarte-tura-completari-display";
import {
  findMembruProfileByName,
  findMembruProfileByUserId,
  type MembruProfileLookups,
} from "@/lib/member/profile-lookup";
import { parseParticipantNames } from "@/lib/member/picker";
import {
  raportTuraCompletareGalerieUrls,
  raportTuraGalerieUrls,
  raportTuraIntocmitLaLabel,
  raportTuraListTitle,
  raportTuraPerioadaLabel,
  raportTuraDriveUrl,
  type RaportTuraEntry,
} from "@/lib/rapoarte-tura";
import { cn } from "@/lib/utils";
import { RaportMembruInline } from "./RaportMembruInline";
import { RaportTuraDriveLinkButton } from "./RaportTuraDriveLinkButton";

type RaportTuraDetailProps = {
  entry: RaportTuraEntry;
  pesteriClub?: PesteraClubLinkSummary[];
  completari?: RaportTuraCompletareRow[];
  membriLookups: MembruProfileLookups;
  membruProfileHref: (membruId: string) => string;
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
        <dd className="mt-1.5 whitespace-pre-wrap break-words">{children}</dd>
      </div>
    </div>
  );
}

function EmptyValue() {
  return <span className="text-muted-foreground">—</span>;
}

export function RaportTuraDetail({
  entry,
  pesteriClub = [],
  completari = [],
  membriLookups,
  membruProfileHref,
}: RaportTuraDetailProps) {
  const galerieUrls = raportTuraGalerieUrls(entry);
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
    <AdminBentoTile className="admin-form-panel gap-0 p-4 sm:p-8">
      <dl className="space-y-2 sm:grid sm:grid-cols-2 sm:gap-x-8 sm:gap-y-5 sm:space-y-0 xl:grid-cols-4">
        <DetailField label="Data / perioada">
          <span className="tabular-nums">{raportTuraPerioadaLabel(entry)}</span>
        </DetailField>

        <DetailField label="Locul">{entry.locul?.trim() || <EmptyValue />}</DetailField>

        <DetailField label="Scopul">{entry.scopul?.trim() || <EmptyValue />}</DetailField>

        <DetailField label="Peșteri (registru)">
          {pesteriClub.length === 0 ? (
            <EmptyValue />
          ) : (
            <ul className="flex flex-wrap gap-x-3 gap-y-1">
              {pesteriClub.map((pestera) => (
                <li key={pestera.id}>
                  <Link
                    href={`${PESTERI_CLUB_ADMIN_PATH}/${pestera.id}`}
                    className="underline-offset-4 hover:underline"
                  >
                    {pestera.nume}
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </DetailField>
      </dl>

      <dl className="mt-4 space-y-2 border-t border-border/60 pt-4 sm:mt-6 sm:grid sm:grid-cols-2 sm:gap-x-8 sm:gap-y-5 sm:space-y-0 sm:pt-6 xl:grid-cols-4">
        <DetailField label="Întocmit" hideMobileLabel>
          <div className="flex w-full flex-col gap-1.5 sm:block">
            <RaportMembruInline
              displayName={entry.intocmit}
              profile={intocmitProfile}
              profileHref={intocmitProfile ? membruProfileHref(intocmitProfile.id) : null}
            />
            <span className="tabular-nums text-xs text-muted-foreground sm:hidden">
              {raportTuraIntocmitLaLabel(entry.created_at)}
            </span>
          </div>
        </DetailField>

        <DetailField label="Data întocmirii" hideOnMobile>
          <span className="tabular-nums">{raportTuraIntocmitLaLabel(entry.created_at)}</span>
        </DetailField>

        {completariAltii.length > 0 ? (
          <DetailField label="Completări" className="sm:col-span-2" hideOnMobile>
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
                    profile={profile}
                    profileHref={profile ? membruProfileHref(profile.id) : null}
                  />
                );
              })}
            </div>
          </DetailField>
        ) : null}
      </dl>

      <div className="mt-5 space-y-5 sm:mt-8 sm:space-y-6 [&>section:first-child]:border-t-0 [&>section:first-child]:pt-0">
        {participantNames.length > 0 ? (
          <section className="border-t border-border/60 pt-4 sm:pt-6">
            <h2 className={cn(detailLabelClassName, "hidden sm:block")}>Participanți</h2>
            <div className="text-sm sm:hidden">
              <span className="font-medium text-muted-foreground">Participanți: </span>
            </div>
            <ul className="mt-1.5 flex flex-wrap gap-3 text-sm sm:mt-3 sm:gap-10 sm:text-base">
              {participantNames.map((name, index) => {
                const profile = findMembruProfileByName(name, membriLookups);
                return (
                  <li key={`${index}-${name}`}>
                    <RaportMembruInline
                      displayName={name}
                      profile={profile}
                      profileHref={profile ? membruProfileHref(profile.id) : null}
                    />
                  </li>
                );
              })}
            </ul>
          </section>
        ) : null}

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
          return (
            <section key={c.id} className="border-t border-border/60 pt-6">
              <h2 className="text-xs font-semibold uppercase tracking-[0.12em] text-muted-foreground">
                Completare
              </h2>
              <div className="mt-3">
                <RaportMembruInline
                  displayName={autor}
                  profile={profile}
                  profileHref={profile ? membruProfileHref(profile.id) : null}
                  className="font-medium text-foreground"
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
            />
          </section>
        ) : null}
      </div>
    </AdminBentoTile>
  );
}
