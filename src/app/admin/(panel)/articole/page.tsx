import type { Metadata } from "next";
import Link from "next/link";
import { PlusIcon } from "lucide-react";
import { AdminPageIntro } from "@/app/admin/_components/AdminPageIntro";
import { AdminShell } from "@/app/admin/_components/AdminShell";
import { Button } from "@/components/admin-ui/button";
import { requireAdmin } from "@/lib/admin/auth";
import { ARTICOLE_MEMBRU_ADMIN_PATH } from "@/lib/articol-membru";
import { getArticoleMembruEntries, getArticoleMembruSterse } from "@/lib/articol-membru-data";
import { ArticoleMembruTabs } from "./ArticoleMembruTabs";
import { ArticolMembruListPanel } from "./ArticolMembruListPanel";

export const metadata: Metadata = { title: "Articole" };

export default async function AdminArticolePage() {
  const session = await requireAdmin();
  const [entries, sters] = await Promise.all([
    getArticoleMembruEntries(),
    getArticoleMembruSterse(),
  ]);

  return (
    <AdminShell
      toolbar={
        <div className="flex w-full flex-wrap items-center justify-between gap-x-4 gap-y-2">
          <ArticoleMembruTabs
            showSterseTab={session.canDeleteClubEntries}
            stersCount={sters.length}
          />
          <Button nativeButton={false} render={<Link href={`${ARTICOLE_MEMBRU_ADMIN_PATH}/nou`} />}>
            <PlusIcon />
            Articol nou
          </Button>
        </div>
      }
    >
      <AdminPageIntro
        title="Articole"
        description={`${entries.length} ${entries.length === 1 ? "articol" : "articole"} — varianta simplificată față de rapoartele de tură.`}
      />
      <ArticolMembruListPanel
        entries={entries}
        basePath={ARTICOLE_MEMBRU_ADMIN_PATH}
        canCreate
        createHref={`${ARTICOLE_MEMBRU_ADMIN_PATH}/nou`}
      />
    </AdminShell>
  );
}