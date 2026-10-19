import type { Metadata } from "next";
import Link from "next/link";
import { MountainIcon, PlusIcon } from "lucide-react";
import { AdminPageIntro } from "@/app/admin/_components/AdminPageIntro";
import { AdminShell } from "@/app/admin/_components/AdminShell";
import { Button } from "@/components/admin-ui/button";
import { requireAdmin } from "@/lib/admin/auth";
import { PESTERI_CLUB_ADMIN_PATH } from "@/lib/pesteri-club";
import {
  getPesteriClubEntries,
  getPesteriClubSterse,
} from "@/lib/pesteri-club-data";
import { PesteriClubListPanel } from "./PesteriClubListPanel";
import { PesteriClubTabs } from "./PesteriClubTabs";

export const metadata: Metadata = { title: "Registru peșteri" };

export default async function AdminPesteriClubPage() {
  const session = await requireAdmin();
  const canDelete = session.canDeleteClubEntries;
  const entries = await getPesteriClubEntries();
  const sters = await getPesteriClubSterse();

  return (
    <AdminShell
      toolbar={
        <div className="flex w-full flex-wrap items-center justify-between gap-x-4 gap-y-2">
          <PesteriClubTabs
            showSterseTab={session.isAdministrator}
            stersCount={sters.length}
          />
          <Button
            nativeButton={false}
            render={<Link href={`${PESTERI_CLUB_ADMIN_PATH}/nou`} />}
          >
            <PlusIcon />
            Adaugă
          </Button>
        </div>
      }
    >
      <div className="space-y-4">
        <AdminPageIntro
          title="Registru peșteri"
          icon={<MountainIcon className="size-5" aria-hidden />}
          description={
            <>
              {entries.length} {entries.length === 1 ? "intrare" : "intrări"}
            </>
          }
        />
        <PesteriClubListPanel entries={entries} canDelete={canDelete} />
      </div>
    </AdminShell>
  );
}
