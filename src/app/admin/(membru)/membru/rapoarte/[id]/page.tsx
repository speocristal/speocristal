import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeftIcon } from "lucide-react";
import { AdminPageIntro } from "@/app/admin/_components/AdminPageIntro";
import { AdminShell } from "@/app/admin/_components/AdminShell";
import { Button } from "@/components/admin-ui/button";
import { RaportTuraDetail } from "@/app/admin/(panel)/rapoarte/RaportTuraDetail";
import { requireApprovedMember } from "@/lib/member/auth";
import { MEMBER_RAPOARTE_PATH } from "@/lib/member/auth";
import { raportTuraListTitle } from "@/lib/rapoarte-tura";
import { getPesteriClubForRaport } from "@/lib/rapoarte-tura-pesteri-club-data";
import { getRaportTuraEntryById } from "@/lib/rapoarte-tura-data";

const dateFormatter = new Intl.DateTimeFormat("ro-RO", {
  day: "numeric",
  month: "long",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
});

function parseId(raw: string) {
  const id = Number(raw);
  return Number.isInteger(id) && id > 0 ? id : null;
}

type PageParams = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: PageParams): Promise<Metadata> {
  const { id } = await params;
  const parsed = parseId(id);
  const entry = parsed ? await getRaportTuraEntryById(parsed) : null;

  return {
    title: entry ? raportTuraListTitle(entry) : "Raport de tură",
  };
}

export default async function MemberRaportDetailPage({ params }: PageParams) {
  await requireApprovedMember();

  const { id } = await params;
  const parsed = parseId(id);
  if (!parsed) {
    notFound();
  }

  const [entry, pesteriClub] = await Promise.all([
    getRaportTuraEntryById(parsed),
    getPesteriClubForRaport(parsed),
  ]);
  if (!entry) {
    notFound();
  }

  return (
    <AdminShell
      toolbarStart={
        <Button
          variant="outline"
          nativeButton={false}
          render={<Link href={MEMBER_RAPOARTE_PATH} />}
        >
          <ArrowLeftIcon />
          Înapoi
        </Button>
      }
    >
      <AdminPageIntro
        title={raportTuraListTitle(entry)}
        description={`Ultima modificare: ${dateFormatter.format(new Date(entry.updated_at))}`}
      />
      <RaportTuraDetail entry={entry} pesteriClub={pesteriClub} />
    </AdminShell>
  );
}
