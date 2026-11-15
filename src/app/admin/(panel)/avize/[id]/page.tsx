import type { ReactNode } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { HistoryIcon, MailCheckIcon, PencilIcon } from "lucide-react";
import { AdminToolbarBack } from "@/app/admin/_components/AdminToolbarBack";
import { AdminBentoTile } from "@/app/admin/_components/AdminBentoTile";
import { AdminPageIntro } from "@/app/admin/_components/AdminPageIntro";
import { AdminShell } from "@/app/admin/_components/AdminShell";
import { Badge } from "@/components/admin-ui/badge";
import { Button } from "@/components/admin-ui/button";
import { requireAdministrator } from "@/lib/admin/auth";
import { AVIZE_ADMIN_PATH, avizeListHref } from "@/lib/avize";
import {
  getAvizCavitateById,
  getAvizCereriIstoric,
  getAvizeCavitati,
} from "@/lib/avize-data";
import { getMembriForRapoartePicker } from "@/lib/member/data";
import {
  defaultIntocmitForEmail,
  membriToContactPickerOptions,
  membriToPickerOptions,
} from "@/lib/member/picker";
import { AvizDetailCerereButton } from "../AvizDetailCerereButton";
import { DeleteAvizButton } from "../DeleteAvizButton";

type PageProps = {
  params: Promise<{ id: string }>;
};

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { id } = await params;
  const parsed = Number(id);
  const entry = Number.isInteger(parsed) ? await getAvizCavitateById(parsed) : null;
  return {
    title: entry?.denumire_cavitate?.trim() || "Aviz",
  };
}

function DetailField({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="grid gap-1 border-b border-border/50 py-4 last:border-0 sm:grid-cols-[minmax(0,12rem)_1fr] sm:gap-6">
      <dt className="text-sm font-medium text-muted-foreground">{label}</dt>
      <dd className="text-sm text-foreground">{children}</dd>
    </div>
  );
}

function formatSentAt(value: string) {
  return new Intl.DateTimeFormat("ro-RO", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "Europe/Bucharest",
  }).format(new Date(value));
}

function contactNames(value: unknown): string {
  if (!Array.isArray(value)) {
    return "—";
  }
  const names = value
    .map((item) =>
      typeof item === "object" &&
      item !== null &&
      typeof (item as { numeComplet?: unknown }).numeComplet === "string"
        ? (item as { numeComplet: string }).numeComplet.trim()
        : "",
    )
    .filter(Boolean);
  return names.join(", ") || "—";
}

export default async function AdminAvizDetailPage({ params }: PageProps) {
  const session = await requireAdministrator();
  const { id } = await params;
  const parsed = Number(id);
  if (!Number.isInteger(parsed) || parsed <= 0) {
    notFound();
  }

  const entry = await getAvizCavitateById(parsed);
  if (!entry) {
    notFound();
  }

  const [history, avizEntries, membri] = await Promise.all([
    getAvizCereriIstoric(parsed),
    getAvizeCavitati(entry.an),
    getMembriForRapoartePicker(),
  ]);
  const membriOptions = membriToPickerOptions(membri);
  const membriContactOptions = membriToContactPickerOptions(membri);
  const defaultAutor = defaultIntocmitForEmail(session.email, membri);

  const editHref = `${AVIZE_ADMIN_PATH}/${parsed}/edit`;
  const epuizat = entry.intrari_ramase === 0;
  const partial = entry.intrari_ramase < entry.nr_intrari && !epuizat;

  return (
    <AdminShell toolbarStart={<AdminToolbarBack href={avizeListHref(entry.an)} />}>
      <AdminPageIntro
        title={entry.denumire_cavitate}
        description={`An ${entry.an} · inventar ${entry.nr_inventar}`}
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <AvizDetailCerereButton
              entry={entry}
              avizEntries={avizEntries}
              membriOptions={membriOptions}
              membriContactOptions={membriContactOptions}
              defaultAutor={defaultAutor}
            />
            <Button nativeButton={false} render={<Link href={editHref} />}>
              <PencilIcon />
              Editează
            </Button>
            <DeleteAvizButton id={entry.id} an={entry.an} label={entry.denumire_cavitate} />
          </div>
        }
      />

      <AdminBentoTile className="px-5 py-2 sm:px-7">
        <dl>
          <DetailField label="An aviz">
            <span className="tabular-nums">{entry.an}</span>
          </DetailField>
          <DetailField label="Nr. de inventar">{entry.nr_inventar}</DetailField>
          <DetailField label="Aria naturală protejată">{entry.aria_naturala_protejata}</DetailField>
          <DetailField label="Nr. intrări">{entry.nr_intrari}</DetailField>
          <DetailField label="Intrări rămase">
            {partial || epuizat ? (
              <Badge variant={epuizat ? "destructive" : "secondary"} className="rounded-full tabular-nums">
                {entry.intrari_ramase}/{entry.nr_intrari}
              </Badge>
            ) : (
              <span className="tabular-nums">
                {entry.intrari_ramase}/{entry.nr_intrari}
              </span>
            )}
          </DetailField>
          <DetailField label="Nr. pers.">{entry.nr_pers}</DetailField>
          <DetailField label="Ordine în listă">
            <span className="tabular-nums">{entry.ordine}</span>
          </DetailField>
        </dl>
      </AdminBentoTile>

      <AdminBentoTile className="gap-0 overflow-hidden p-0 sm:p-0">
        <div className="flex items-center gap-3 border-b border-border/60 px-5 py-4 sm:px-7">
          <div className="flex size-9 items-center justify-center rounded-lg bg-primary/10 text-primary">
            <HistoryIcon className="size-4" aria-hidden />
          </div>
          <div>
            <h2 className="font-medium">Istoric cereri trimise</h2>
            <p className="text-sm text-muted-foreground">
              {history.length} {history.length === 1 ? "cerere" : "cereri"} pentru această cavitate
            </p>
          </div>
        </div>

        {history.length === 0 ? (
          <p className="px-5 py-8 text-center text-sm text-muted-foreground sm:px-7">
            Nu a fost trimisă încă nicio cerere pentru această cavitate.
          </p>
        ) : (
          <ol className="divide-y divide-border/60">
            {history.map((item) => (
              <li key={item.id} className="px-5 py-4 sm:px-7">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                  <div className="flex min-w-0 items-start gap-3">
                    <div className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-full bg-emerald-500/10 text-emerald-700 dark:text-emerald-400">
                      <MailCheckIcon className="size-4" aria-hidden />
                    </div>
                    <div className="min-w-0">
                      <p className="font-medium">
                        Trimisă de {item.autor}
                      </p>
                      <p className="mt-0.5 text-sm text-muted-foreground">
                        {formatSentAt(item.trimisaLa)} · {item.trimisaDeEmail}
                      </p>
                      <p className="mt-1 text-sm text-muted-foreground">
                        Contacte urgență: {contactNames(item.contacte)}
                      </p>
                    </div>
                  </div>
                  <Badge variant="secondary" className="w-fit rounded-full tabular-nums">
                    {item.intrariInainte} → {item.intrariDupa} rămase
                  </Badge>
                </div>
                <details className="mt-3 rounded-lg border border-border/60 bg-muted/20 px-3 py-2">
                  <summary className="cursor-pointer text-sm font-medium">Vezi mesajul trimis</summary>
                  <p className="mt-3 whitespace-pre-wrap border-t border-border/50 pt-3 text-sm leading-relaxed text-muted-foreground">
                    {item.mesaj}
                  </p>
                </details>
              </li>
            ))}
          </ol>
        )}
      </AdminBentoTile>
    </AdminShell>
  );
}