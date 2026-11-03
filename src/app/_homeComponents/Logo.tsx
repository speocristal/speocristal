import Image from "next/image";
import { CLUB_NAME } from "@/lib/club";
import { cn } from "@/lib/utils";

type LogoProps = {
  className?: string;
  priority?: boolean;
};

export function Logo({ className, priority }: LogoProps) {
  return (
    <Image
      src="/logo.png"
      alt={CLUB_NAME}
      width={120}
      height={120}
      /** PNG de 7 KB — nu merită trecut prin optimizer (și era cerut la 64px pentru afișări de 100px). */
      unoptimized
      priority={priority}
      className={cn("size-16 object-contain", className)}
    />
  );
}
