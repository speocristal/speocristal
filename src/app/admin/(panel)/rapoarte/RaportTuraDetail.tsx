import type { ReactNode } from "react";
import { AdminBentoTile } from "@/app/admin/_components/AdminBentoTile";
import { NoutateGalerie } from "@/app/noutati/NoutateGalerie";
import { noutateGalerieUrls } from "@/lib/noutati";
import {
  raportTuraListTitle,
  raportTuraPerioadaLabel,
  type RaportTuraEntry,
} from "@/lib/rapoarte-tura";

function DetailSection({ label, children }: { label: string; children: ReactNode }) {
  if (children == null || (typeof children === "string" && !children.trim())) {
    return null;
  }

  return (
    <section className="border-t border-border/60 pt-6 first:border-t-0 first:pt-0">
      <h2 className="text-xs font-semibold uppercase tracking-[0.12em] text-muted-foreground">
        {label}
      </h2>
      <div className="mt-3 text-sm leading-7 text-foreground sm:text-base">{children}</div>
    </section>
  );
}

function MultilineText({ value }: { value: string }) {
  const trimmed = value.trim();
  if (!trimmed) {
    return null;
  }

  return <p className="whitespace-pre-wrap">{trimmed}</p>;
}

type RaportTuraDetailProps = {
  entry: RaportTuraEntry;
};

export function RaportTuraDetail({ entry }: RaportTuraDetailProps) {
  const galerieUrls = noutateGalerieUrls(entry);
  const title = raportTuraListTitle(entry);

  return (
    <AdminBentoTile className="admin-form-panel gap-0 p-6 sm:p-8">
      <dl className="grid gap-1 sm:grid-cols-[minmax(0,11rem)_1fr] sm:gap-x-8 sm:gap-y-2">
        <dt className="text-xs font-semibold uppercase tracking-[0.12em] text-muted-foreground">
          Nume
        </dt>
        <dd className="mb-4 font-medium sm:mb-0">{entry.nume}</dd>

        <dt className="text-xs font-semibold uppercase tracking-[0.12em] text-muted-foreground">
          Număr
        </dt>
        <dd className="mb-4 font-medium tabular-nums sm:mb-0">{entry.nr}</dd>

        <dt className="text-xs font-semibold uppercase tracking-[0.12em] text-muted-foreground">
          Întocmit
        </dt>
        <dd className="mb-4 sm:mb-0">{entry.intocmit}</dd>

        <dt className="text-xs font-semibold uppercase tracking-[0.12em] text-muted-foreground">
          Data / perioada
        </dt>
        <dd className="mb-4 tabular-nums sm:mb-0">{raportTuraPerioadaLabel(entry)}</dd>

        <dt className="text-xs font-semibold uppercase tracking-[0.12em] text-muted-foreground">
          Locul
        </dt>
        <dd className="mb-4 whitespace-pre-wrap sm:mb-0">{entry.locul}</dd>

        <dt className="text-xs font-semibold uppercase tracking-[0.12em] text-muted-foreground">
          Scopul
        </dt>
        <dd className="mb-4 whitespace-pre-wrap sm:mb-0">{entry.scopul}</dd>

        <dt className="text-xs font-semibold uppercase tracking-[0.12em] text-muted-foreground">
          Loc de cazare / campare / parcare
        </dt>
        <dd className="mb-4 whitespace-pre-wrap text-muted-foreground sm:mb-0">
          {entry.loc_cazare?.trim() ? entry.loc_cazare : "—"}
        </dd>
      </dl>

      <div className="mt-8 space-y-6">
        <DetailSection label="Participanți">
          <MultilineText value={entry.participanti} />
        </DetailSection>

        <DetailSection label="Descriere tură">
          {entry.activitati_derulate?.trim() ? (
            <div
              className="articol-continut text-sm leading-7 sm:text-base"
              dangerouslySetInnerHTML={{ __html: entry.activitati_derulate }}
            />
          ) : null}
        </DetailSection>

        <DetailSection label="Activități viitoare necesare">
          <MultilineText value={entry.activitati_viitoare ?? ""} />
        </DetailSection>

        <DetailSection label="Echipament utilizat">
          <MultilineText value={entry.echipament_utilizat ?? ""} />
        </DetailSection>

        <DetailSection label="Echipament suplimentar pentru activități viitoare">
          <MultilineText value={entry.echipament_viitor ?? ""} />
        </DetailSection>

        {galerieUrls.length > 0 ? (
          <section className="border-t border-border/60 pt-8">
            <NoutateGalerie urls={galerieUrls} titlu={title} layout="mosaic" />
          </section>
        ) : null}
      </div>
    </AdminBentoTile>
  );
}
