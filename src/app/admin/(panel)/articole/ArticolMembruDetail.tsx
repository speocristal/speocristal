import Link from "next/link";
import { AdminBentoTile } from "@/app/admin/_components/AdminBentoTile";
import { NoutateGalerie } from "@/app/noutati/NoutateGalerie";
import { NoutateVideoGalerie } from "@/app/noutati/NoutateVideoGalerie";
import { galerieVideoFromDb } from "@/lib/galerie-video";
import { isEmptyNoutateHtml } from "@/lib/noutati-html";
import type { PesteraClubLinkSummary } from "@/lib/articol-membru-pesteri-club-data";
import { PESTERI_CLUB_ADMIN_PATH } from "@/lib/pesteri-club";
import {
  articolMembruDataLabel,
  articolMembruListTitle,
  articolMembruReferinteLines,
  type ArticolMembruEntry,
} from "@/lib/articol-membru";

type ArticolMembruDetailProps = {
  entry: ArticolMembruEntry;
  pesteriClub?: PesteraClubLinkSummary[];
  /** `null` = fără linkuri (panou membru). Omit = registru admin. */
  pesteraLinkBase?: string | null;
};

export function ArticolMembruDetail({
  entry,
  pesteriClub = [],
  pesteraLinkBase = PESTERI_CLUB_ADMIN_PATH,
}: ArticolMembruDetailProps) {
  const title = articolMembruListTitle(entry);
  const videos = galerieVideoFromDb(entry.videouri_youtube);
  const galerie = entry.galerie.filter((url) => url?.trim());
  const referinteBibliografice = articolMembruReferinteLines(entry.referinte_text ?? "");

  return (
    <div className="space-y-4">
      <AdminBentoTile className="p-5 sm:p-7">
        <dl className="grid gap-3 text-sm sm:grid-cols-2">
          <div>
            <dt className="text-muted-foreground">Întocmit</dt>
            <dd className="font-medium">{entry.intocmit}</dd>
          </div>
          <div>
            <dt className="text-muted-foreground">Data</dt>
            <dd className="font-medium tabular-nums">{articolMembruDataLabel(entry.data_articol)}</dd>
          </div>
        </dl>
      </AdminBentoTile>

      {!isEmptyNoutateHtml(entry.continut) ? (
        <AdminBentoTile className="p-5 sm:p-7">
          <h2 className="text-xs font-semibold uppercase tracking-[0.12em] text-muted-foreground">
            Text
          </h2>
          <div
            className="articol-continut mt-4 text-sm leading-7 sm:text-base"
            dangerouslySetInnerHTML={{ __html: entry.continut }}
          />
        </AdminBentoTile>
      ) : null}

      {galerie.length > 0 ? (
        <AdminBentoTile className="p-5 sm:p-7">
          <h2 className="text-xs font-semibold uppercase tracking-[0.12em] text-muted-foreground">
            Imagini
          </h2>
          <div className="mt-4">
            <NoutateGalerie urls={galerie} titlu={title} layout="mosaic" showTitle={false} />
          </div>
        </AdminBentoTile>
      ) : null}

      {pesteriClub.length > 0 ? (
        <AdminBentoTile className="p-5 sm:p-7">
          <h2 className="text-xs font-semibold uppercase tracking-[0.12em] text-muted-foreground">
            Peșteri club
          </h2>
          <ul className="mt-3 flex flex-wrap gap-2">
            {pesteriClub.map((pestera) => (
              <li key={pestera.id}>
                {pesteraLinkBase === null ? (
                  <span className="rounded-full border border-border/60 bg-muted/30 px-3 py-1 text-sm">
                    {pestera.nume}
                  </span>
                ) : (
                  <Link
                    href={`${pesteraLinkBase}/${pestera.id}`}
                    className="rounded-full border border-border/60 bg-muted/30 px-3 py-1 text-sm hover:bg-muted/60"
                  >
                    {pestera.nume}
                  </Link>
                )}
              </li>
            ))}
          </ul>
        </AdminBentoTile>
      ) : null}

      {referinteBibliografice.length > 0 ? (
        <AdminBentoTile className="p-5 sm:p-7">
          <h2 className="text-xs font-semibold uppercase tracking-[0.12em] text-muted-foreground">
            Referințe
          </h2>
          <ul className="mt-3 list-inside list-decimal space-y-2 text-sm leading-relaxed">
            {referinteBibliografice.map((line, index) => (
              <li key={`${index}-${line.slice(0, 40)}`}>{line}</li>
            ))}
          </ul>
        </AdminBentoTile>
      ) : null}

      {videos.length > 0 ? (
        <AdminBentoTile className="p-5 sm:p-7">
          <h2 className="text-xs font-semibold uppercase tracking-[0.12em] text-muted-foreground">
            Video
          </h2>
          <div className="mt-4">
            <NoutateVideoGalerie videos={videos} titlu={title} showTitle={false} className="mt-0" />
          </div>
        </AdminBentoTile>
      ) : null}
    </div>
  );
}