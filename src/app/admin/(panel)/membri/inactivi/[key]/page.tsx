import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { AdminToolbarBack } from "@/app/admin/_components/AdminToolbarBack";
import { AdminShell } from "@/app/admin/_components/AdminShell";
import { MembruInactivProfileView } from "@/app/admin/_components/MembruInactivProfileView";
import { MembruProfileRapoarteSection } from "@/app/admin/_components/MembruProfileRapoarteSection";
import { requireAdmin } from "@/lib/admin/auth";
import {
  filterRapoarteMentioningInactiveKey,
  getMembruInactivDinRaportByKey,
} from "@/lib/membri-inactivi-rapoarte";
import { MEMBRI_INACTIVI_ADMIN_PATH } from "@/lib/member/admin-paths";
import { getMembriForAdmin } from "@/lib/member/data";
import { normalizeParticipantKey } from "@/lib/member/picker";
import { PESTERI_CLUB_ADMIN_PATH } from "@/lib/pesteri-club";
import { getPesteriClubMapForRapoarte } from "@/lib/rapoarte-tura-pesteri-club-data";
import { RAPOARTE_TURA_ADMIN_PATH } from "@/lib/rapoarte-tura";
import { getRapoarteTuraEntries } from "@/lib/rapoarte-tura-data";

type PageParams = { params: Promise<{ key: string }> };

function parseInactiveKey(raw: string) {
  try {
    const decoded = decodeURIComponent(raw);
    const key = normalizeParticipantKey(decoded);
    return key.length >= 2 ? key : null;
  } catch {
    return null;
  }
}

export async function generateMetadata({ params }: PageParams): Promise<Metadata> {
  const { key: raw } = await params;
  const key = parseInactiveKey(raw);
  if (!key) {
    return { title: "Profil inactiv" };
  }
  const [membri, rapoarte] = await Promise.all([getMembriForAdmin(), getRapoarteTuraEntries()]);
  const inactiv = getMembruInactivDinRaportByKey(key, membri, rapoarte);
  return { title: inactiv?.displayName ?? "Profil inactiv" };
}

export default async function AdminMembruInactivProfilePage({ params }: PageParams) {
  await requireAdmin();
  const { key: raw } = await params;
  const key = parseInactiveKey(raw);
  if (!key) {
    notFound();
  }

  const [membri, rapoarteTura] = await Promise.all([
    getMembriForAdmin(),
    getRapoarteTuraEntries(),
  ]);

  const inactiv = getMembruInactivDinRaportByKey(key, membri, rapoarteTura);
  if (!inactiv) {
    notFound();
  }

  const rapoarte = filterRapoarteMentioningInactiveKey(rapoarteTura, key);
  const pesteriByRaport = await getPesteriClubMapForRapoarte(rapoarte.map((r) => r.id));

  return (
    <AdminShell
      toolbarStart={
        <AdminToolbarBack href={MEMBRI_INACTIVI_ADMIN_PATH}>Inactivi în rapoarte</AdminToolbarBack>
      }
    >
      <div className="space-y-6">
        <MembruInactivProfileView inactiv={inactiv} />
        <MembruProfileRapoarteSection
          rapoarte={rapoarte}
          pesteriByRaport={Object.fromEntries(pesteriByRaport)}
          pesteriLinkBasePath={PESTERI_CLUB_ADMIN_PATH}
          detailBasePath={RAPOARTE_TURA_ADMIN_PATH}
        />
      </div>
    </AdminShell>
  );
}
