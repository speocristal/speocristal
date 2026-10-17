import { cn } from "@/lib/utils";
import {
  profileAvatarFallbackStyle,
  profileAvatarInitials,
  profileAvatarUrl,
  type ProfileAvatarSource,
} from "@/lib/account/avatar";
import { PROFILE_AVATAR_MAX_PX } from "@/lib/media/profile-avatar";

type UserAvatarProps = ProfileAvatarSource & {
  className?: string;
  size?: "sm" | "md" | "lg";
};

const sizeClasses = {
  sm: "size-8 text-xs",
  md: "size-10 text-sm",
  lg: "size-16 text-base",
} as const;

export function UserAvatar({ className, size = "sm", ...source }: UserAvatarProps) {
  const url = profileAvatarUrl(source);
  const initials = profileAvatarInitials(source);
  const box = cn(
    "flex shrink-0 items-center justify-center overflow-hidden rounded-full font-semibold tracking-tight",
    sizeClasses[size],
    className,
  );

  if (url) {
    return (
      <span className={cn(box, "bg-muted ring-1 ring-black/8 dark:ring-white/12")}>
        {/* eslint-disable-next-line @next/next/no-img-element -- URL R2 extern, dimensiuni mici */}
        <img
          key={url}
          src={url}
          alt=""
          width={PROFILE_AVATAR_MAX_PX}
          height={PROFILE_AVATAR_MAX_PX}
          decoding="async"
          loading="lazy"
          className="size-full object-cover"
        />
      </span>
    );
  }

  const colors = profileAvatarFallbackStyle(source);

  return (
    <span
      className={cn(box, "ring-1 ring-black/10 shadow-sm dark:ring-white/15")}
      style={colors}
    >
      {initials}
    </span>
  );
}
