import Link from "next/link";
import { AdminBentoTile } from "@/app/admin/_components/AdminBentoTile";
import { Badge } from "@/components/admin-ui/badge";
import type { PesteraClubLinkSummary } from "@/lib/rapoarte-tura-pesteri-club-data";
import { PESTERI_CLUB_ADMIN_PATH } from "@/lib/pesteri-club";
import { NoutateGalerie } from "@/app/noutati/NoutateGalerie";
import { isEmptyNoutateHtml } from "@/lib/noutati-html";
import type { RaportTuraCompletareRow } from "@/lib/rapoarte-tura-completari-data";
import {
  raportTuraGalerieUrls,
  raportTuraListTitle,
  raportTuraPerioadaLabel,
  type RaportTuraEntry,
} from "@/lib/rapoarte-tura";

type RaportTuraDetailProps = {
  entry: RaportTuraEntry;
  pesteriClub?: PesteraClubLinkSummary[];
  completari?: RaportTuraCompletareRow[];
};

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
}: RaportTuraDetailProps) {
  const galerieUrls = raportTuraGalerieUrls(entry);
  const completariCuText = completari.filter((c) => !isEmptyNoutateHtml(c.completare));
  const completariAutori = completari.map((c) => c.autor.trim()).filter(Boolean);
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
        <dd className="mb-4 sm:mb-0">{entry.intocmit}</dd>

        {completariAutori.length > 0 ? (
          <>
            <dt className="text-xs font-semibold uppercase tracking-[0.12em] text-muted-foreground">
              Completări
            </dt>
            <dd className="mb-4 sm:mb-0">{completariAutori.join(", ")}</dd>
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
            <ul className="flex flex-wrap gap-2">
              {pesteriClub.map((pestera) => (
                <li key={pestera.id}>
                  <Link href={`${PESTERI_CLUB_ADMIN_PATH}/${pestera.id}`}>
                    <Badge
                      variant="secondary"
                      className="rounded-full font-normal hover:bg-secondary/80"
                    >
                      {pestera.nume}
                    </Badge>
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
        <ReportTextSection label="Participanți" value={entry.participanti} />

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

        {completariCuText.map((c) => (
          <section key={c.id} className="border-t border-border/60 pt-6">
            <h2 className="text-xs font-semibold uppercase tracking-[0.12em] text-muted-foreground">
              Completare — {c.autor.trim()}
            </h2>
            <div
              className="articol-continut mt-3 text-sm leading-7 sm:text-base"
              dangerouslySetInnerHTML={{ __html: c.completare }}
            />
          </section>
        ))}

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
            <NoutateGalerie urls={galerieUrls} titlu={title} layout="mosaic" />
          </section>
        ) : null}
      </div>
    </AdminBentoTile>
  );
}
