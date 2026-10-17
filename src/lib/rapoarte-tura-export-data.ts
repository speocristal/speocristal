import "server-only";

import { stripHtml } from "@/lib/noutati";
import type { PesteraClubLinkSummary } from "@/lib/rapoarte-tura-pesteri-club-data";
import type { RaportTuraCompletareRow } from "@/lib/rapoarte-tura-completari-data";
import { filterCompletariNotFromIntocmit } from "@/lib/rapoarte-tura-completari-display";
import type { MembruProfileLookups } from "@/lib/member/profile-lookup";
import { isEmptyNoutateHtml } from "@/lib/noutati-html";
import {
  raportTuraCompletareGalerieUrls,
  raportTuraGalerieUrls,
  raportTuraListTitle,
  raportTuraIntocmitLaLabel,
  raportTuraPerioadaLabel,
  type RaportTuraEntry,
} from "@/lib/rapoarte-tura";

export type RaportTuraExportField = { label: string; value: string };

export type RaportTuraExportSection = { heading: string; body: string };

export type RaportTuraExportAttachment = { label: string; url: string };

export type RaportTuraExportPayload = {
  title: string;
  subtitle: string;
  filenameBase: string;
  fields: RaportTuraExportField[];
  sections: RaportTuraExportSection[];
  attachments: RaportTuraExportAttachment[];
};

function display(value: string | null | undefined, fallback = "—") {
  const trimmed = value?.trim();
  return trimmed ? trimmed : fallback;
}

function multilineBody(value: string | null | undefined) {
  return value?.trim() ?? "";
}

export function raportTuraExportFilenameBase(entry: Pick<RaportTuraEntry, "nr" | "nume" | "slug">) {
  const fromNume = entry.nume
    .trim()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-zA-Z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60);

  return fromNume ? `raport-${entry.nr}-${fromNume}` : `raport-${entry.nr}`;
}

export function buildRaportTuraExportPayload(
  entry: RaportTuraEntry,
  pesteriClub: PesteraClubLinkSummary[],
  completari: RaportTuraCompletareRow[] = [],
  membriLookups?: MembruProfileLookups,
): RaportTuraExportPayload {
  const pesteriLabel =
    pesteriClub.length > 0 ? pesteriClub.map((p) => p.nume).join(", ") : "—";

  const completariExport = membriLookups
    ? filterCompletariNotFromIntocmit(entry.intocmit, completari, membriLookups)
    : completari;

  const fields: RaportTuraExportField[] = [
    { label: "Nume raport", value: display(entry.nume) },
    { label: "Număr", value: String(entry.nr) },
    { label: "Întocmit", value: display(entry.intocmit) },
    { label: "Data întocmirii", value: raportTuraIntocmitLaLabel(entry.created_at) },
    ...(completariExport.length > 0
      ? [{ label: "Completări", value: completariExport.map((c) => c.autor.trim()).join(", ") }]
      : []),
    { label: "Data / perioada", value: raportTuraPerioadaLabel(entry) },
    { label: "Peșteri (registru)", value: pesteriLabel },
    { label: "Locul", value: display(entry.locul) },
    { label: "Scopul", value: display(entry.scopul) },
    {
      label: "Loc de cazare / campare / parcare",
      value: display(entry.loc_cazare, "—"),
    },
  ];

  const sections: RaportTuraExportSection[] = [
    { heading: "Participanți", body: multilineBody(entry.participanti) },
    {
      heading: "Descriere tură",
      body: stripHtml(entry.activitati_derulate ?? ""),
    },
    ...completariExport
      .filter(
        (c) =>
          !isEmptyNoutateHtml(c.completare) || raportTuraCompletareGalerieUrls(c).length > 0,
      )
      .map((c) => ({
        heading: `Completare (${c.autor.trim()})`,
        body: stripHtml(c.completare),
      })),
    {
      heading: "Activități viitoare necesare",
      body: multilineBody(entry.activitati_viitoare),
    },
    {
      heading: "Echipament utilizat",
      body: multilineBody(entry.echipament_utilizat),
    },
    {
      heading: "Echipament suplimentar pentru activități viitoare",
      body: multilineBody(entry.echipament_viitor),
    },
    {
      heading: "Echipament lăsat în peșteră",
      body: multilineBody(entry.echipament_lasat_in_pestera),
    },
  ].filter((section) => section.body.length > 0);

  const attachments: RaportTuraExportAttachment[] = [];
  if (entry.fisa_echipare?.trim()) {
    attachments.push({ label: "Fișă de echipare", url: entry.fisa_echipare.trim() });
  }
  for (const [index, url] of raportTuraGalerieUrls(entry).entries()) {
    attachments.push({ label: `Galerie foto ${index + 1}`, url });
  }
  for (const c of completariExport) {
    const autor = c.autor.trim();
    for (const [index, url] of raportTuraCompletareGalerieUrls(c).entries()) {
      attachments.push({
        label: `Completare ${autor} — imagine ${index + 1}`,
        url,
      });
    }
  }
  for (const [index, url] of (entry.galerie_sedinta ?? []).entries()) {
    const trimmed = url?.trim();
    if (trimmed) {
      attachments.push({ label: `Raport ședință ${index + 1}`, url: trimmed });
    }
  }

  return {
    title: `Raport de tură nr. ${entry.nr}`,
    subtitle: raportTuraListTitle(entry),
    filenameBase: raportTuraExportFilenameBase(entry),
    fields,
    sections,
    attachments,
  };
}
