import Link from "next/link";
import { ClipboardListIcon, UsersIcon } from "lucide-react";
import { AdminPageIntro } from "@/app/admin/_components/AdminPageIntro";
import { AdminShell } from "@/app/admin/_components/AdminShell";
import { Button } from "@/components/admin-ui/button";
import {
  MEMBER_DIRECTORY_PATH,
  MEMBER_RAPOARTE_PATH,
} from "@/lib/member/auth";

export default function MemberHomePage() {
  return (
    <AdminShell>
      <AdminPageIntro
        title="Spațiul membrilor"
        description="Rapoarte de tură (consultare) și lista membrilor clubului."
      />
      <div className="flex flex-wrap gap-3">
        <Button nativeButton={false} render={<Link href={MEMBER_RAPOARTE_PATH} />}>
          <ClipboardListIcon className="size-4" aria-hidden />
          Rapoarte de tură
        </Button>
        <Button
          variant="outline"
          nativeButton={false}
          render={<Link href={MEMBER_DIRECTORY_PATH} />}
        >
          <UsersIcon className="size-4" aria-hidden />
          Membri club
        </Button>
      </div>
    </AdminShell>
  );
}
