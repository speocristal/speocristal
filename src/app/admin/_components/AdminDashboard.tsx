import Link from "next/link";
import {
  ArrowRightIcon,
  BookOpenIcon,
  ExternalLinkIcon,
  MailIcon,
  MountainIcon,
  NewspaperIcon,
  PlusIcon,
  SparklesIcon,
} from "lucide-react";
import { Badge } from "@/components/admin-ui/badge";
import { Button } from "@/components/admin-ui/button";
import { formatAn } from "@/lib/istorie";
import { stripHtml } from "@/lib/noutati";
import type { IstorieEntry } from "@/lib/istorie";
import type { NoutateEntry } from "@/lib/noutati";
import { AdminBentoTile } from "./AdminBentoTile";
import { AdminShell } from "./AdminShell";

const dateFormatter = new Intl.DateTimeFormat("ro-RO", {
  day: "numeric",
  month: "short",
  year: "numeric",
});

type AdminDashboardProps = {
  istorie: IstorieEntry[];
  noutati: NoutateEntry[];
  pesteri: { id: number }[];
};

function StatGauge({
  label,
  value,
  max,
  tone,
}: {
  label: string;
  value: number;
  max: number;
  tone: "primary" | "accent";
}) {
  const pct = max > 0 ? Math.min(100, Math.round((value / max) * 100)) : 0;
  const stroke = tone === "primary" ? "var(--primary)" : "var(--chart-2, #64748b)";

  return (
    <div className="flex flex-col items-center gap-2">
      <div
        className="relative flex size-28 items-end justify-center sm:size-32"
        role="img"
        aria-label={`${label}: ${value}`}
      >
        <svg viewBox="0 0 120 70" className="size-full overflow-visible">
          <path
            d="M 10 65 A 50 50 0 0 1 110 65"
            fill="none"
            stroke="currentColor"
            strokeWidth="10"
            className="text-muted/40"
            strokeLinecap="round"
          />
          <path
            d="M 10 65 A 50 50 0 0 1 110 65"
            fill="none"
            stroke={stroke}
            strokeWidth="10"
            strokeLinecap="round"
            pathLength={100}
            strokeDasharray={`${pct} 100`}
          />
        </svg>
        <span className="absolute bottom-0 font-semibold tabular-nums text-3xl tracking-tight">
          {value}
        </span>
      </div>
      <p className="text-center text-xs text-muted-foreground">{label}</p>
    </div>
  );
}

const FLOW_STEPS = [
  { title: "Scrie", href: "/admin/noutati/nou", desc: "Noutate sau an în cronologie" },
  { title: "Editează", href: "/admin/noutati", desc: "Rich text, galerie, video" },
  { title: "Publică", href: "/noutati", desc: "Live pe site, fără redeploy" },
] as const;

const overviewDateFormatter = new Intl.DateTimeFormat("ro-RO", {
  day: "numeric",
  month: "long",
  year: "numeric",
});

export function AdminDashboard({ istorie, noutati, pesteri }: AdminDashboardProps) {
  const first = istorie[0];
  const last = istorie[istorie.length - 1];
  const latestIstorie = [...istorie]
    .sort((a, b) => b.updated_at.localeCompare(a.updated_at))
    .slice(0, 6);
  const latestNoutati = noutati.slice(0, 6);
  const totalContent = istorie.length + noutati.length;
  const period =
    first && last ? `${first.an}–${last.an_sfarsit ?? last.an}` : "—";

  const totalPublic = istorie.length + noutati.length + pesteri.length;

  return (
    <AdminShell>
      <div className="flex flex-wrap items-end justify-between gap-4 pb-2">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">Panou</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {overviewDateFormatter.format(new Date())}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button
            variant="outline"
            className="rounded-full border-border/50 bg-background/40"
            nativeButton={false}
            render={<Link href="/admin/noutati" />}
          >
            Vezi noutăți
          </Button>
          <Button className="rounded-full" nativeButton={false} render={<Link href="/admin/noutati/nou" />}>
            <PlusIcon />
            Noutate nouă
          </Button>
        </div>
      </div>

      <div className="admin-bento-grid">
        <AdminBentoTile className="admin-stat-card col-span-12 gap-2 sm:col-span-4">
          <p className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
            Conținut public
          </p>
          <p className="text-4xl font-semibold tabular-nums tracking-tight">{totalPublic}</p>
          <p className="mt-auto text-xs leading-5 text-muted-foreground">
            Noutăți, peșteri și intrări în cronologie
          </p>
        </AdminBentoTile>

        <AdminBentoTile className="admin-stat-card col-span-12 gap-2 sm:col-span-4">
          <p className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
            Noutăți
          </p>
          <p className="text-4xl font-semibold tabular-nums tracking-tight">{noutati.length}</p>
          <p className="mt-auto text-xs leading-5 text-muted-foreground">
            Articole în jurnalul clubului
          </p>
        </AdminBentoTile>

        <AdminBentoTile className="admin-stat-card col-span-12 gap-2 sm:col-span-4">
          <p className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
            Peșteri
          </p>
          <p className="text-4xl font-semibold tabular-nums tracking-tight">{pesteri.length}</p>
          <p className="mt-auto text-xs leading-5 text-muted-foreground">
            Fișe publicate pe /pesteri
          </p>
        </AdminBentoTile>

        <AdminBentoTile className="col-span-12 gap-4 lg:col-span-8 lg:min-h-[220px]">
          <div className="flex items-start gap-3">
            <span className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-primary/10 text-primary">
              <SparklesIcon className="size-5" />
            </span>
            <div>
              <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">
                Bun venit în administrare
              </h1>
              <p className="mt-1 max-w-xl text-sm leading-6 text-muted-foreground">
                Modificările apar imediat pe site. Perioada acoperită:{" "}
                <span className="font-medium text-foreground">{period}</span>.
              </p>
            </div>
          </div>
          <div className="mt-auto flex flex-wrap gap-2 pt-4">
            <Button nativeButton={false} render={<Link href="/admin/noutati/nou" />}>
              <PlusIcon />
              Noutate
            </Button>
            <Button
              variant="secondary"
              nativeButton={false}
              render={<Link href="/admin/istorie/nou" />}
            >
              <PlusIcon />
              An în istorie
            </Button>
          </div>
        </AdminBentoTile>

        <AdminBentoTile className="col-span-12 gap-6 lg:col-span-8 lg:row-span-2">
          <div>
            <h2 className="text-lg font-semibold">Parcurs publicare</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              De la draft la pagină publică — același flux pentru noutăți și cronologie.
            </p>
          </div>
          <ol className="grid gap-3 sm:grid-cols-3">
            {FLOW_STEPS.map((step, index) => (
              <li key={step.title}>
                <Link
                  href={step.href}
                  className="group flex h-full flex-col rounded-2xl border border-border/40 bg-background/35 p-4 backdrop-blur-sm transition-colors hover:border-primary/30 hover:bg-background/50"
                >
                  <span className="flex size-8 items-center justify-center rounded-full bg-background text-sm font-semibold shadow-sm">
                    {index + 1}
                  </span>
                  <span className="mt-3 font-medium">{step.title}</span>
                  <span className="mt-1 text-xs leading-5 text-muted-foreground">
                    {step.desc}
                  </span>
                  <ArrowRightIcon className="mt-3 size-4 text-muted-foreground transition-transform group-hover:translate-x-0.5" />
                </Link>
              </li>
            ))}
          </ol>
        </AdminBentoTile>

        <AdminBentoTile className="col-span-12 gap-3 lg:col-span-4 lg:row-span-2">
          <h2 className="text-lg font-semibold">Acțiuni rapide</h2>
          <div className="grid flex-1 gap-2">
            {[
              { href: "/admin/noutati/nou", label: "Adaugă noutate", icon: NewspaperIcon },
              { href: "/admin/pesteri/nou", label: "Adaugă peșteră", icon: MountainIcon },
              { href: "/admin/istorie/nou", label: "Adaugă an", icon: BookOpenIcon },
              { href: "/admin/contact/mesaje", label: "Mesaje contact", icon: MailIcon },
              { href: "/admin/contact/header", label: "Header contact", icon: MailIcon },
              { href: "/noutati", label: "Preview noutăți", icon: ExternalLinkIcon },
              { href: "/pesteri", label: "Preview peșteri", icon: ExternalLinkIcon },
              { href: "/istorie", label: "Preview Despre noi", icon: ExternalLinkIcon },
              { href: "/contact", label: "Preview contact", icon: ExternalLinkIcon },
            ].map((item) => (
              <Button
                key={item.href}
                variant="outline"
                className="admin-quick-link h-auto justify-start px-4 py-3 text-left shadow-none"
                nativeButton={false}
                render={
                  item.href.startsWith("/admin") ? (
                    <Link href={item.href} />
                  ) : (
                    <a href={item.href} target="_blank" rel="noreferrer" />
                  )
                }
              >
                <item.icon className="size-4 shrink-0" />
                <span className="flex-1">{item.label}</span>
                <ArrowRightIcon className="size-4 opacity-40" />
              </Button>
            ))}
          </div>
        </AdminBentoTile>

        <AdminBentoTile className="col-span-12 gap-4 lg:col-span-7">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-lg font-semibold">Ultimele noutăți</h2>
            <Button
              variant="ghost"
              size="sm"
              nativeButton={false}
              render={<Link href="/admin/noutati" />}
            >
              Toate
              <ArrowRightIcon />
            </Button>
          </div>
          {latestNoutati.length === 0 ? (
            <p className="text-sm text-muted-foreground">Nu există încă noutăți.</p>
          ) : (
            <div className="overflow-x-auto rounded-2xl border border-border/35 bg-background/30 backdrop-blur-sm">
              <table className="w-full min-w-[320px] text-left text-sm">
                <thead className="bg-muted/40 text-xs text-muted-foreground">
                  <tr>
                    <th className="px-4 py-2.5 font-medium">Titlu</th>
                    <th className="hidden px-4 py-2.5 font-medium sm:table-cell">Dată</th>
                    <th className="px-4 py-2.5 font-medium">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/40">
                  {latestNoutati.map((entry) => (
                    <tr key={entry.id} className="bg-card/50 hover:bg-muted/30">
                      <td className="max-w-[200px] truncate px-4 py-3 font-medium">
                        <Link
                          href={`/admin/noutati/${entry.id}`}
                          className="hover:underline"
                        >
                          {entry.titlu}
                        </Link>
                      </td>
                      <td className="hidden whitespace-nowrap px-4 py-3 text-muted-foreground sm:table-cell">
                        {dateFormatter.format(new Date(entry.created_at))}
                      </td>
                      <td className="px-4 py-3">
                        <Badge variant="secondary" className="rounded-full">
                          Public
                        </Badge>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </AdminBentoTile>

        <AdminBentoTile className="col-span-12 gap-4 lg:col-span-5">
          <h2 className="text-lg font-semibold">Conținut pe site</h2>
          <div className="flex flex-wrap items-center justify-around gap-6 py-2">
            <StatGauge
              label="Ani (Despre noi)"
              value={istorie.length}
              max={Math.max(istorie.length, noutati.length, 1)}
              tone="primary"
            />
            <StatGauge
              label="Articole noutăți"
              value={noutati.length}
              max={Math.max(istorie.length, noutati.length, 1)}
              tone="accent"
            />
          </div>
          <p className="text-center text-xs text-muted-foreground">
            Total {totalContent} elemente publicate
          </p>
        </AdminBentoTile>

        <AdminBentoTile className="col-span-12 gap-4">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-lg font-semibold">Cronologie recentă</h2>
            <Button
              variant="ghost"
              size="sm"
              nativeButton={false}
              render={<Link href="/admin/istorie" />}
            >
              Toate
              <ArrowRightIcon />
            </Button>
          </div>
          {latestIstorie.length === 0 ? (
            <p className="text-sm text-muted-foreground">Nu există încă intrări.</p>
          ) : (
            <ul className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
              {latestIstorie.map((entry) => (
                <li key={entry.id}>
                  <Link
                    href={`/admin/istorie/${entry.id}`}
                    className="flex flex-col rounded-2xl border border-border/40 bg-muted/20 p-4 transition-colors hover:bg-muted/40"
                  >
                    <span className="font-semibold tabular-nums">
                      {formatAn(entry.an, entry.an_sfarsit)}
                    </span>
                    <span className="mt-1 line-clamp-2 text-xs leading-5 text-muted-foreground">
                      {stripHtml(entry.descriere).replace(/\s+/g, " ")}
                    </span>
                    <span className="mt-2 text-[11px] text-muted-foreground">
                      {dateFormatter.format(new Date(entry.updated_at))}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </AdminBentoTile>
      </div>
    </AdminShell>
  );
}
