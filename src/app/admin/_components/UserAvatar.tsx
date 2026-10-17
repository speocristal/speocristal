import { cn } from "@/lib/utils";
import { profileAvatarInitials, profileAvatarUrl, type ProfileAvatarSource } from "@/lib/account/avatar";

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
    "flex shrink-0 items-center justify-center overflow-hidden rounded-full bg-sidebar-primary font-medium text-sidebar-primary-foreground",
    sizeClasses[size],
    className,
  );

  if (url) {
    return (
      <span className={box}>
        {/* eslint-disable-next-line @next/next/no-img-element -- URL R2 extern, dimensiuni mici */}
        <img key={url} src={url} alt="" className="size-full object-cover" />
      </span>
    );
  }

  return <span className={box}>{initials}</span>;
}
