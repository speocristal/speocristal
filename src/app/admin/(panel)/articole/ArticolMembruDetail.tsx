import type { ReactNode } from "react";
import Link from "next/link";
import { CalendarDaysIcon } from "lucide-react";
import { AdminBentoTile } from "@/app/admin/_components/AdminBentoTile";
import { NoutateGalerie } from "@/app/noutati/NoutateGalerie";
import { NoutateVideoGalerie } from "@/app/noutati/NoutateVideoGalerie";
import { galerieVideoFromDb } from "@/lib/galerie-video";
import { isEmptyNoutateHtml } from "@/lib/noutati-html";
import type { PesteraClubLinkSummary } from "@/lib/articol-membru-pesteri-club-data";
import {
  findMembruProfileByName,
  findMembruProfileByUserId,
  type MembruProfileLookups,
} from "@/lib/member/profile-lookup";
import { PESTERI_CLUB_ADMIN_PATH } from "@/lib/pesteri-club";
import { RaportMembruInline } from "../rapoarte/RaportMembruInline";
import {
  articolMembruDataLabel,
  articolMembruListTitle,
  articolMembruReferinteLines,
  type ArticolMembruEntry,
} from "@/lib/articol-membru";
import { cn } from "@/lib/utils";

type ArticolMembruDetailProps = {
  entry: ArticolMembruEntry;
  pesteriClub?: PesteraClubLinkSummary[];
  /** `null` = fără linkuri (panou membru). Omit = registru admin. */
  pesteraLinkBase?: string | null;
  membriLookups?: MembruProfileLookups;
  membruProfileHref?: (membruId: string) => string;
  inactiveMembruProfileHref?: (name: string) => string;
};

const detailLabelClassName =
  "text-xs font-semibold uppercase tracking-[0.12em] text-muted-foreground";

function DetailField({
  label,
  className,
  children,
}: {
  label: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <div className={cn("min-w-0", className)}>
      <div className="flex flex-wrap items-baseline gap-x-1.5 text-sm leading-snug sm:hidden">
        <span className="shrink-0 font-medium text-muted-foreground">{label}:</span>
        <div className="min-w-0 break-words">{children}</div>
      </div>
      <div className="hidden sm:block">
        <dt className={detailLabelClassName}>{label}</dt>
        <dd className="mt-2 whitespace-pre-wrap break-words text-sm leading-7 sm:text-base">
          {children}
        </dd>
      </div>
    </div>
  );
}

function EmptyValue() {
  return <span className="text-muted-foreground">—</span>;
}

const ultimaModificareFormatter = new Intl.DateTimeFormat("ro-RO", {
  day: "numeric",
  month: "long",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
});

function articolUltimaModificareLabel(updatedAt: string) {
  return ultimaModificareFormatter.format(new Date(updatedAt));
}

function resolveIntocmitProfile(
  entry: Pick<ArticolMembruEntry, "intocmit" | "creat_de">,
  lookups?: MembruProfileLookups,
) {
  if (!lookups) {
    return null;
  }
  const byAuthor = findMembruProfileByUserId(entry.creat_de, lookups);
  if (byAuthor) {
    return byAuthor;
  }
  return findMembruProfileByName(entry.intocmit, lookups);
}

export function ArticolMembruDetail({
  entry,
  pesteriClub = [],
  pesteraLinkBase = PESTERI_CLUB_ADMIN_PATH,
  membriLookups,
  membruProfileHref,
  inactiveMembruProfileHref,
}: ArticolMembruDetailProps) {
  const title = articolMembruListTitle(entry);
  const intocmit = entry.intocmit?.trim() || "";
  const intocmitProfile = resolveIntocmitProfile(entry, membriLookups);
  const intocmitProfileHref =
    intocmitProfile && membruProfileHref ? membruProfileHref(intocmitProfile.id) : null;
  const intocmitInactiveHref =
    !intocmitProfile && inactiveMembruProfileHref && intocmit
      ? inactiveMembruProfileHref(intocmit)
      : null;
  const videos = galerieVideoFromDb(entry.videouri_youtube);
  const galerie = entry.galerie.filter((url) => url?.trim());
  const referinteBibliografice = articolMembruReferinteLines(entry.referinte_text ?? "");
  const hasText = !isEmptyNoutateHtml(entry.continut);

  return (
    <div className="raport-detail space-y-5">
      <AdminBentoTile className="raport-detail-card gap-5 p-5 sm:p-7">
        <h2 className="text-base font-semibold tracking-tight">Detalii articol</h2>
        <dl className="space-y-2 sm:grid sm:grid-cols-2 sm:gap-x-8 sm:gap-y-5 sm:space-y-0">
          <DetailField label="Întocmit">
            {intocmit ? (
              <RaportMembruInline
                displayName={intocmit}
                profile={intocmitProfile}
                profileHref={intocmitProfileHref}
                inactiveProfileHref={intocmitInactiveHref}
              />
            ) : (
              <EmptyValue />
            )}
          </DetailField>

          <DetailField label="Data">
            <span className="inline-flex items-center gap-2 font-medium tabular-nums">
              <CalendarDaysIcon className="size-4 text-primary" aria-hidden />
              {articolMembruDataLabel(entry.data_articol)}
            </span>
          </DetailField>

          <DetailField label="Peșteri" className="sm:col-span-2">
            {pesteriClub.length === 0 ? (
              <EmptyValue />
            ) : pesteraLinkBase === null ? (
              <ul className="flex flex-wrap gap-2">
                {pesteriClub.map((pestera) => (
                  <li
                    key={pestera.id}
                    className="inline-flex rounded-lg border border-primary/10 bg-primary/5 px-2.5 py-1 text-sm font-medium text-foreground"
                  >
                    {pestera.nume}
                  </li>
                ))}
              </ul>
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
        </dl>
      </AdminBentoTile>

      <AdminBentoTile className="raport-detail-card gap-0 p-5 sm:p-8">
        <div className="raport-reading w-full space-y-7 [&>section:first-child]:border-t-0 [&>section:first-child]:pt-0">
          {hasText ? (
            <section className="border-t border-border/60 pt-6">
              <h2 className="text-xs font-semibold uppercase tracking-[0.12em] text-muted-foreground">
                Text
              </h2>
              <div
                className="articol-continut mt-3 text-sm leading-7 sm:text-base"
                dangerouslySetInnerHTML={{ __html: entry.continut }}
              />
            </section>
          ) : null}

          {referinteBibliografice.length > 0 ? (
            <section className="border-t border-border/60 pt-6">
              <h2 className="text-xs font-semibold uppercase tracking-[0.12em] text-muted-foreground">
                Referințe
              </h2>
              <ul className="mt-3 list-inside list-decimal space-y-2 text-sm leading-relaxed sm:text-base">
                {referinteBibliografice.map((line, index) => (
                  <li key={`${index}-${line.slice(0, 40)}`}>{line}</li>
                ))}
              </ul>
            </section>
          ) : null}

          {galerie.length > 0 ? (
            <section className="border-t border-border/60 pt-8">
              <h2 className="mb-4 text-xs font-semibold uppercase tracking-[0.12em] text-muted-foreground">
                Galerie foto
              </h2>
              <NoutateGalerie
                urls={galerie}
                titlu={title}
                layout="mosaic"
                showTitle={false}
                compact
              />
            </section>
          ) : null}

          {videos.length > 0 ? (
            <section className="border-t border-border/60 pt-8">
              <h2 className="mb-4 text-xs font-semibold uppercase tracking-[0.12em] text-muted-foreground">
                Galerie video
              </h2>
              <NoutateVideoGalerie
                videos={videos}
                titlu={title}
                showTitle={false}
                className="mt-0"
              />
            </section>
          ) : null}
        </div>

        <p className="mt-8 w-full border-t border-border/60 pt-5 text-xs text-muted-foreground">
          Ultima modificare: {articolUltimaModificareLabel(entry.updated_at)}
        </p>
      </AdminBentoTile>
    </div>
  );
}