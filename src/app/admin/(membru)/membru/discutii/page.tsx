import type { Metadata } from "next";
import Link from "next/link";
import { MessageSquarePlusIcon, MessagesSquareIcon } from "lucide-react";
import { AdminPageIntro } from "@/app/admin/_components/AdminPageIntro";
import { AdminShell } from "@/app/admin/_components/AdminShell";
import { Button } from "@/components/admin-ui/button";
import { getDiscutiiTeme } from "@/lib/discutii-data";
import { requireApprovedMember } from "@/lib/member/auth";
import { MEMBER_DISCUTII_PATH } from "@/lib/member/paths";
import { DiscutieTemeList } from "./DiscutieTemeList";

export const metadata: Metadata = { title: "Discuții" };

export default async function MemberDiscutiiPage() {
  await requireApprovedMember();
  const teme = await getDiscutiiTeme();

  return (
    <AdminShell
      toolbar={
        <Button
          nativeButton={false}
          render={<Link href={`${MEMBER_DISCUTII_PATH}/nou`} />}
        >
          <MessageSquarePlusIcon />
          Temă nouă
        </Button>
      }
    >
      <AdminPageIntro
        title="Discuții"
        icon={<MessagesSquareIcon className="size-5" aria-hidden />}
        description={
          <>
            {teme.length} {teme.length === 1 ? "temă" : "teme"} — comentariile se actualizează în
            timp real pe pagina discuției.
          </>
        }
      />
      <DiscutieTemeList initialTeme={teme} basePath={MEMBER_DISCUTII_PATH} />
    </AdminShell>
  );
}