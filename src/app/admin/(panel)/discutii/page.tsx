import type { Metadata } from "next";
import Link from "next/link";
import { MessageSquarePlusIcon, MessagesSquareIcon } from "lucide-react";
import { AdminPageIntro } from "@/app/admin/_components/AdminPageIntro";
import { AdminShell } from "@/app/admin/_components/AdminShell";
import { Button } from "@/components/admin-ui/button";
import { DiscutieTemeList } from "@/app/admin/(membru)/membru/discutii/DiscutieTemeList";
import { DISCUTII_ADMIN_PATH } from "@/lib/discutii";
import { getDiscutiiTeme } from "@/lib/discutii-data";
import { requireAdmin } from "@/lib/admin/auth";

export const metadata: Metadata = { title: "Discuții" };

export default async function AdminDiscutiiPage() {
  await requireAdmin();
  const teme = await getDiscutiiTeme();

  return (
    <AdminShell
      toolbar={
        <Button nativeButton={false} render={<Link href={`${DISCUTII_ADMIN_PATH}/nou`} />}>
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
            {teme.length} {teme.length === 1 ? "temă" : "teme"} — aceleași discuții ca în spațiul
            membrilor.
          </>
        }
      />
      <DiscutieTemeList initialTeme={teme} basePath={DISCUTII_ADMIN_PATH} />
    </AdminShell>
  );
}