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
  type RaportTuraEntry,
} from "@/lib/rapoarte-tura";
import { RaportMembruInline } from "./RaportMembruInline";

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

export function RaportTuraDetail({
  entry,
  pesteriClub = [],
  completari = [],
  membriLookups,
  membruProfileHref,
}: RaportTuraDetailProps) {
  const galerieUrls = raportTuraGalerieUrls(entry);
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
    <AdminBentoTile className="admin-form-panel gap-0 p-6 sm:p-8">
      <dl className="grid gap-1 sm:grid-cols-[minmax(0,11rem)_1fr] sm:gap-x-8 sm:gap-y-2">
        <dt className="text-xs font-semibold uppercase tracking-[0.12em] text-muted-foreground">
          Nume
        </dt>
        <dd className="mb-4 font-medium sm:mb-0">{entry.nume}</dd>

        <dt className="text-xs font-semibold uppercase tracking-[0.12em] text-muted-foreground">
          Întocmit
        </dt>
        <dd className="mb-4 sm:mb-0">
          <RaportMembruInline
            displayName={entry.intocmit}
            profile={intocmitProfile}
            profileHref={intocmitProfile ? membruProfileHref(intocmitProfile.id) : null}
          />
        </dd>

        <dt className="text-xs font-semibold uppercase tracking-[0.12em] text-muted-foreground">
          Data întocmirii
        </dt>
        <dd className="mb-4 tabular-nums sm:mb-0">{raportTuraIntocmitLaLabel(entry.created_at)}</dd>

        {completariAltii.length > 0 ? (
          <>
            <dt className="text-xs font-semibold uppercase tracking-[0.12em] text-muted-foreground">
              Completări
            </dt>
            <dd className="mb-4 flex flex-wrap gap-x-4 gap-y-2 sm:mb-0">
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
            </dd>
          </>
        ) : null}

        <dt className="text-xs font-semibold uppercase tracking-[0.12em] text-muted-foreground">
          Data / perioada
        </dt>
        <dd className="mb-4 tabular-nums sm:mb-0">{raportTuraPerioadaLabel(entry)}</dd>

        <dt className="text-xs font-semibold uppercase tracking-[0.12em] text-muted-foreground">
          Peșteri (registru)
        </dt>
        <dd className="mb-4 sm:mb-0">
          {pesteriClub.length === 0 ? (
            <span className="text-muted-foreground">—</span>
          ) : (
            <ul className="flex flex-wrap gap-x-3 gap-y-1">
              {pesteriClub.map((pestera) => (
                <li key={pestera.id}>
                  <Link
                    href={`${PESTERI_CLUB_ADMIN_PATH}/${pestera.id}`}
                    className="font-medium text-foreground underline-offset-4 hover:underline"
                  >
                    {pestera.nume}
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </dd>

        <dt className="text-xs font-semibold uppercase tracking-[0.12em] text-muted-foreground">
          Locul
        </dt>
        <dd className="mb-4 whitespace-pre-wrap sm:mb-0">{entry.locul}</dd>

        <dt className="text-xs font-semibold uppercase tracking-[0.12em] text-muted-foreground">
          Scopul
        </dt>
        <dd className="mb-4 whitespace-pre-wrap sm:mb-0">{entry.scopul}</dd>

        {entry.loc_cazare?.trim() ? (
          <>
            <dt className="text-xs font-semibold uppercase tracking-[0.12em] text-muted-foreground">
              Loc de cazare / campare / parcare
            </dt>
            <dd className="mb-4 whitespace-pre-wrap sm:mb-0">{entry.loc_cazare.trim()}</dd>
          </>
        ) : null}
      </dl>

      <div className="mt-8 space-y-6 [&>section:first-child]:border-t-0 [&>section:first-child]:pt-0">
        {participantNames.length > 0 ? (
          <section className="border-t border-border/60 pt-6">
            <h2 className="text-xs font-semibold uppercase tracking-[0.12em] text-muted-foreground">
              Participanți
            </h2>
            <ul className="mt-3 flex flex-wrap gap-10 text-sm sm:text-base">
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
                  />
                </div>
              ) : null}
            </section>
          );
        })}

        <ReportTextSection label="Activități viitoare necesare" value={entry.activitati_viitoare} />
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

        {galerieUrls.length > 0 ? (
          <section className="border-t border-border/60 pt-8">
            <h2 className="mb-4 text-xs font-semibold uppercase tracking-[0.12em] text-muted-foreground">
              Galerie foto
            </h2>
            <NoutateGalerie urls={galerieUrls} titlu={title} layout="mosaic" />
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
            />
          </section>
        ) : null}
      </div>
    </AdminBentoTile>
  );
}
