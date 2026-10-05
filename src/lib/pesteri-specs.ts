import type { LucideIcon } from "lucide-react";
import {
  ArrowUpDownIcon,
  LayersIcon,
  MoveHorizontalIcon,
  MountainIcon,
  WaypointsIcon,
} from "lucide-react";
import type { PesteraEntry } from "@/lib/pesteri";

export type PesteraSpecFields = Pick<
  PesteraEntry,
  | "dezvoltare_m"
  | "denivelare_total_m"
  | "denivelare_pozitiva_m"
  | "denivelare_negativa_m"
  | "extensie_m"
  | "altitudine_absoluta_m"
  | "altitudine_relativa_m"
>;

export type PesteraSpecRow = {
  id: string;
  label: string;
  value: string;
  /** Detaliu pe rând separat în hero (ex. componente denivelare). */
  valueDetail?: string;
  icon: LucideIcon;
  /** Valoare scurtă pentru badge pe imagine (ex. „44 m”). */
  shortValue: string;
};

export const PESTERI_METRI_MAX = 99_999;

function formatMetri(value: number) {
  return `${value} m`;
}

function formatDenivelare(entry: PesteraSpecFields): PesteraSpecRow | null {
  const total = entry.denivelare_total_m;
  const pozitiva = entry.denivelare_pozitiva_m;
  const negativa = entry.denivelare_negativa_m;

  if (total == null && pozitiva == null && negativa == null) {
    return null;
  }

  const totalDisplay =
    total ??
    (pozitiva != null && negativa != null ? pozitiva + negativa : pozitiva ?? negativa ?? null);

  if (totalDisplay == null) {
    return null;
  }

  const value = formatMetri(totalDisplay);
  let valueDetail: string | undefined;
  if (negativa != null || pozitiva != null) {
    const neg = negativa != null ? `-${negativa}` : "…";
    const poz = pozitiva != null ? `+${pozitiva}` : "…";
    valueDetail = `(${neg} ; ${poz})`;
  }

  return {
    id: "denivelare",
    label: "Denivelare",
    value,
    valueDetail,
    shortValue: formatMetri(totalDisplay),
    icon: ArrowUpDownIcon,
  };
}

export function pesteraSpecRows(entry: PesteraSpecFields): PesteraSpecRow[] {
  const rows: PesteraSpecRow[] = [];

  if (entry.dezvoltare_m != null) {
    rows.push({
      id: "dezvoltare",
      label: "Dezvoltare",
      value: formatMetri(entry.dezvoltare_m),
      shortValue: formatMetri(entry.dezvoltare_m),
      icon: WaypointsIcon,
    });
  }

  const denivelare = formatDenivelare(entry);
  if (denivelare) {
    rows.push(denivelare);
  }

  if (entry.extensie_m != null) {
    rows.push({
      id: "extensie",
      label: "Extensie",
      value: formatMetri(entry.extensie_m),
      shortValue: formatMetri(entry.extensie_m),
      icon: MoveHorizontalIcon,
    });
  }

  if (entry.altitudine_absoluta_m != null) {
    rows.push({
      id: "altitudine-absoluta",
      label: "Altitudine absolută",
      value: formatMetri(entry.altitudine_absoluta_m),
      shortValue: formatMetri(entry.altitudine_absoluta_m),
      icon: MountainIcon,
    });
  }

  if (entry.altitudine_relativa_m != null) {
    rows.push({
      id: "altitudine-relativa",
      label: "Altitudine relativă",
      value: formatMetri(entry.altitudine_relativa_m),
      shortValue: formatMetri(entry.altitudine_relativa_m),
      icon: LayersIcon,
    });
  }

  return rows;
}

export function pesteraHasSpecs(entry: PesteraSpecFields) {
  return pesteraSpecRows(entry).length > 0;
}

export function pesteraSpecDisplayValue(row: PesteraSpecRow) {
  return row.valueDetail ? `${row.value} ${row.valueDetail}` : row.value;
}
