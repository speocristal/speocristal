import type { Metadata } from "next";
import Link from "next/link";
import { PlusIcon } from "lucide-react";
import { AdminPageIntro } from "@/app/admin/_components/AdminPageIntro";
import { AdminShell } from "@/app/admin/_components/AdminShell";
import { Button } from "@/components/admin-ui/button";
import { ArticolMembruListPanel } from "@/app/admin/(panel)/articole/ArticolMembruListPanel";
import { requireApprovedMember } from "@/lib/member/auth";
import { MEMBER_ARTICOLE_PATH } from "@/lib/member/paths";
import { getArticoleMembruEntries } from "@/lib/articol-membru-data";

export const metadata: Metadata = { title: "Articole" };

export default async function MemberArticolePage() {
  await requireApprovedMember();
  const entries = await getArticoleMembruEntries();

  return (
    <AdminShell
      toolbar={
        <Button nativeButton={false} render={<Link href={`${MEMBER_ARTICOLE_PATH}/nou`} />}>
          <PlusIcon />
          Articol nou
        </Button>
      }
    >
      <AdminPageIntro
        title="Articole"
        description={`${entries.length} ${entries.length === 1 ? "articol" : "articole"} ale clubului.`}
      />
      <ArticolMembruListPanel
        entries={entries}
        basePath={MEMBER_ARTICOLE_PATH}
        canCreate
        createHref={`${MEMBER_ARTICOLE_PATH}/nou`}
      />
    </AdminShell>
  );
}