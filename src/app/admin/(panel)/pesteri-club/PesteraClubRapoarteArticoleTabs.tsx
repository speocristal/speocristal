"use client";

import { useState } from "react";
import Link from "next/link";
import { AdminBentoTile } from "@/app/admin/_components/AdminBentoTile";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/admin-ui/table";
import {
  articolMembruDataLabel,
  articolMembruListTitle,
  ARTICOLE_MEMBRU_ADMIN_PATH,
  type ArticolMembruEntry,
} from "@/lib/articol-membru";
import type { PesteraClubLinkSummary } from "@/lib/articol-membru-pesteri-club-data";
import {
  raportTuraNumeList,
  raportTuraPerioadaLabel,
  RAPOARTE_TURA_ADMIN_PATH,
  type RaportTuraEntry,
} from "@/lib/rapoarte-tura";
import { PESTERI_CLUB_ADMIN_PATH } from "@/lib/pesteri-club";
import { cn } from "@/lib/utils";

const mobileInlineLabelClassName = "font-medium text-muted-foreground";

type TabId = "rapoarte" | "articole";

function LinkedPesteri({
  pesteri,
  pesteraClubPath,
}: {
  pesteri: PesteraClubLinkSummary[];
  pesteraClubPath: string;
}) {
  if (pesteri.length === 0) {
    return <span className="text-muted-foreground">—</span>;
  }

  return (
    <span className="inline text-foreground">
      {pesteri.map((pestera, index) => (
        <span key={pestera.id}>
          {index > 0 ? ", " : null}
          <Link
            href={`${pesteraClubPath}/${pestera.id}`}
            className="font-medium text-primary underline decoration-primary/35 underline-offset-[3px] transition-colors hover:decoration-primary"
          >
            {pestera.nume}
          </Link>
        </span>
      ))}
    </span>
  );
}

function recordsPlural(count: number, one: string, many: string) {
  return `${count} ${count === 1 ? one : many}`;
}

type PesteraClubRapoarteArticoleTabsProps = {
  rapoarte: RaportTuraEntry[];
  pesteriByRaport: Record<number, PesteraClubLinkSummary[]>;
  articole: ArticolMembruEntry[];
  pesteriByArticol: Record<number, PesteraClubLinkSummary[]>;
  pesteraClubPath?: string;
  rapoartePath?: string;
  articolePath?: string;
};

export function PesteraClubRapoarteArticoleTabs({
  rapoarte,
  pesteriByRaport,
  articole,
  pesteriByArticol,
  pesteraClubPath = PESTERI_CLUB_ADMIN_PATH,
  rapoartePath = RAPOARTE_TURA_ADMIN_PATH,
  articolePath = ARTICOLE_MEMBRU_ADMIN_PATH,
}: PesteraClubRapoarteArticoleTabsProps) {
  const [tab, setTab] = useState<TabId>("rapoarte");

  const tabs = [
    { id: "rapoarte" as const, label: "Rapoarte de tură", count: rapoarte.length },
    { id: "articole" as const, label: "Articole", count: articole.length },
  ];

  return (
    <AdminBentoTile className="gap-0 overflow-hidden p-0 sm:p-0">
      <div className="border-b border-border/60 px-4 py-3 sm:px-5 sm:py-4">
        <div className="flex flex-wrap items-center gap-2">
          {tabs.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              className={cn(
                "admin-section-tab inline-flex items-center gap-2 px-4 py-1.5 text-sm transition-colors",
                tab === item.id
                  ? "admin-nav-pill bg-foreground/10 font-medium text-foreground ring-1 ring-border/60"
                  : "text-muted-foreground hover:bg-muted/60 hover:text-foreground",
              )}
              aria-current={tab === item.id ? "true" : undefined}
            >
              {item.label}
              {item.count > 0 ? (
                <span className="rounded-full bg-muted px-1.5 py-0.5 text-[10px] font-semibold tabular-nums">
                  {item.count}
                </span>
              ) : null}
            </button>
          ))}
        </div>
        <p className="mt-2 text-sm text-muted-foreground">
          {tab === "rapoarte"
            ? recordsPlural(rapoarte.length, "raport asociat", "rapoarte asociate")
            : recordsPlural(articole.length, "articol asociat", "articole asociate")}{" "}
          cu această peșteră.
        </p>
      </div>

      {tab === "rapoarte" ? (
        <RapoarteList
          rapoarte={rapoarte}
          pesteriByRaport={pesteriByRaport}
          rapoartePath={rapoartePath}
          pesteraClubPath={pesteraClubPath}
        />
      ) : (
        <ArticoleList
          articole={articole}
          pesteriByArticol={pesteriByArticol}
          articolePath={articolePath}
          pesteraClubPath={pesteraClubPath}
        />
      )}
    </AdminBentoTile>
  );
}

function RapoarteList({
  rapoarte,
  pesteriByRaport,
  rapoartePath,
  pesteraClubPath,
}: {
  rapoarte: RaportTuraEntry[];
  pesteriByRaport: Record<number, PesteraClubLinkSummary[]>;
  rapoartePath: string;
  pesteraClubPath: string;
}) {
  if (rapoarte.length === 0) {
    return (
      <p className="px-4 py-5 text-sm text-muted-foreground sm:px-5">
        Niciun raport nu menționează încă această peșteră. Le legi din formularul raportului.
      </p>
    );
  }

  return (
    <>
      <ul className="divide-y divide-border/60 md:hidden">
        {rapoarte.map((raport) => {
          const pesteri = pesteriByRaport[raport.id] ?? [];
          return (
            <li key={raport.id} className="px-4 py-3 sm:px-5">
              <Link
                href={`${rapoartePath}/${raport.id}`}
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
                  <LinkedPesteri pesteri={pesteri} pesteraClubPath={pesteraClubPath} />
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
            const pesteri = pesteriByRaport[raport.id] ?? [];
            return (
              <TableRow key={raport.id} className="hover:bg-muted/30">
                <TableCell className="max-w-xs px-5 whitespace-normal">
                  <Link
                    href={`${rapoartePath}/${raport.id}`}
                    className="font-medium hover:underline"
                  >
                    {raportTuraNumeList(raport)}
                  </Link>
                </TableCell>
                <TableCell className="px-5 tabular-nums whitespace-normal text-muted-foreground">
                  {raportTuraPerioadaLabel(raport)}
                </TableCell>
                <TableCell className="max-w-md px-5 whitespace-normal">
                  <LinkedPesteri pesteri={pesteri} pesteraClubPath={pesteraClubPath} />
                </TableCell>
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
    </>
  );
}

function ArticoleList({
  articole,
  pesteriByArticol,
  articolePath,
  pesteraClubPath,
}: {
  articole: ArticolMembruEntry[];
  pesteriByArticol: Record<number, PesteraClubLinkSummary[]>;
  articolePath: string;
  pesteraClubPath: string;
}) {
  if (articole.length === 0) {
    return (
      <p className="px-4 py-5 text-sm text-muted-foreground sm:px-5">
        Niciun articol nu referă încă această peșteră. O legi din formularul articolului (Peșteri
        club).
      </p>
    );
  }

  return (
    <>
      <ul className="divide-y divide-border/60 md:hidden">
        {articole.map((articol) => {
          const pesteri = pesteriByArticol[articol.id] ?? [];
          const title = articolMembruListTitle(articol);
          return (
            <li key={articol.id} className="px-4 py-3 sm:px-5">
              <Link
                href={`${articolePath}/${articol.id}`}
                className="font-medium leading-snug hover:underline"
              >
                {title}
              </Link>
              <div className="mt-1.5 space-y-0.5 text-sm text-muted-foreground">
                <p>
                  <span className={mobileInlineLabelClassName}>Întocmit: </span>
                  <span className="text-foreground">{articol.intocmit}</span>
                </p>
                <p>
                  <span className={mobileInlineLabelClassName}>Data: </span>
                  <span className="tabular-nums text-foreground">
                    {articolMembruDataLabel(articol.data_articol)}
                  </span>
                </p>
                <p className="min-w-0">
                  <span className={mobileInlineLabelClassName}>Peșteră: </span>
                  <LinkedPesteri pesteri={pesteri} pesteraClubPath={pesteraClubPath} />
                </p>
              </div>
            </li>
          );
        })}
      </ul>

      <Table className="admin-bento-table hidden md:table">
        <TableHeader>
          <TableRow className="hover:bg-transparent">
            <TableHead className="h-11 px-5">Titlu</TableHead>
            <TableHead className="px-5">Întocmit</TableHead>
            <TableHead className="px-5">Data</TableHead>
            <TableHead className="px-5">Peșteră</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {articole.map((articol) => {
            const pesteri = pesteriByArticol[articol.id] ?? [];
            const title = articolMembruListTitle(articol);
            return (
              <TableRow key={articol.id} className="hover:bg-muted/30">
                <TableCell className="max-w-xs px-5 whitespace-normal">
                  <Link
                    href={`${articolePath}/${articol.id}`}
                    className="font-medium hover:underline"
                  >
                    {title}
                  </Link>
                </TableCell>
                <TableCell className="px-5 whitespace-normal text-muted-foreground">
                  {articol.intocmit}
                </TableCell>
                <TableCell className="px-5 tabular-nums whitespace-normal text-muted-foreground">
                  {articolMembruDataLabel(articol.data_articol)}
                </TableCell>
                <TableCell className="max-w-md px-5 whitespace-normal">
                  <LinkedPesteri pesteri={pesteri} pesteraClubPath={pesteraClubPath} />
                </TableCell>
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
    </>
  );
}