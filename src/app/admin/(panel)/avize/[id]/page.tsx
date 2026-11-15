import type { ReactNode } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PencilIcon } from "lucide-react";
import { AdminToolbarBack } from "@/app/admin/_components/AdminToolbarBack";
import { AdminBentoTile } from "@/app/admin/_components/AdminBentoTile";
import { AdminPageIntro } from "@/app/admin/_components/AdminPageIntro";
import { AdminShell } from "@/app/admin/_components/AdminShell";
import { Badge } from "@/components/admin-ui/badge";
import { Button } from "@/components/admin-ui/button";
import { requireAdministrator } from "@/lib/admin/auth";
import { AVIZE_ADMIN_PATH, avizeListHref } from "@/lib/avize";
import { getAvizCavitateById } from "@/lib/avize-data";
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

export default async function AdminAvizDetailPage({ params }: PageProps) {
  await requireAdministrator();
  const { id } = await params;
  const parsed = Number(id);
  if (!Number.isInteger(parsed) || parsed <= 0) {
    notFound();
  }

  const entry = await getAvizCavitateById(parsed);
  if (!entry) {
    notFound();
  }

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
                {entry.intrari_ramase}
              </Badge>
            ) : (
              <span className="tabular-nums">{entry.intrari_ramase}</span>
            )}
          </DetailField>
          <DetailField label="Nr. pers.">{entry.nr_pers}</DetailField>
          <DetailField label="Ordine în listă">
            <span className="tabular-nums">{entry.ordine}</span>
          </DetailField>
        </dl>
      </AdminBentoTile>
    </AdminShell>
  );
}