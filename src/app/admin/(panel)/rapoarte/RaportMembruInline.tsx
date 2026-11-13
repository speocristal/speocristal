import Link from "next/link";
import { UserAvatar } from "@/app/admin/_components/UserAvatar";
import type { MembruProfileLookupEntry } from "@/lib/member/profile-lookup";
import { cn } from "@/lib/utils";

type RaportMembruInlineProps = {
  displayName: string;
  profile?: MembruProfileLookupEntry | null;
  profileHref?: string | null;
  /** Profil inactiv în rapoarte (când nu există membru în registru). */
  inactiveProfileHref?: string | null;
  /** Umple un card (ex. participanți) — întregul rând e clicabil. */
  fillCard?: boolean;
  className?: string;
};

export function RaportMembruInline({
  displayName,
  profile,
  profileHref,
  inactiveProfileHref,
  fillCard = false,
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

  const href =
    profile && profileHref ? profileHref : inactiveProfileHref?.trim() ? inactiveProfileHref : null;

  const inner = (
    <span
      className={cn(
        "inline-flex min-w-0 items-center gap-2",
        fillCard && "w-full",
        !href && className,
      )}
    >
      <UserAvatar {...avatarSource} size="sm" />
      <span className="min-w-0 truncate">{displayName}</span>
    </span>
  );

  if (href) {
    return (
      <Link
        href={href}
        className={cn(
          "rounded-md text-foreground transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
          fillCard && "flex w-full min-w-0",
          href && className,
        )}
      >
        {inner}
      </Link>
    );
  }

  return (
    <span className={cn(fillCard && "flex w-full min-w-0", className)}>{inner}</span>
  );
}
