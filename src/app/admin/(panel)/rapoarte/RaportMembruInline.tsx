import Link from "next/link";
import { UserAvatar } from "@/app/admin/_components/UserAvatar";
import type { MembruProfileLookupEntry } from "@/lib/member/profile-lookup";
import { cn } from "@/lib/utils";

type RaportMembruInlineProps = {
  displayName: string;
  profile?: MembruProfileLookupEntry | null;
  profileHref?: string | null;
  className?: string;
};

export function RaportMembruInline({
  displayName,
  profile,
  profileHref,
  className,
}: RaportMembruInlineProps) {
  const avatarSource = profile
    ? {
        email: profile.email,
        prenume: profile.prenume,
        nume: profile.nume,
        avatarUrl: profile.avatarUrl,
      }
    : {
        email: displayName,
        prenume: null,
        nume: null,
        avatarUrl: null,
      };

  const inner = (
    <span className={cn("inline-flex items-center gap-2", className)}>
      <UserAvatar {...avatarSource} size="sm" />
      <span>{displayName}</span>
    </span>
  );

  if (profile && profileHref) {
    return (
      <Link href={profileHref} className="rounded-md hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
        {inner}
      </Link>
    );
  }

  return inner;
}
