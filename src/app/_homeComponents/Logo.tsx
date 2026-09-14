import Image from "next/image";
import { cn } from "@/lib/utils";

type LogoProps = {
  className?: string;
  priority?: boolean;
};

export function Logo({ className, priority }: LogoProps) {
  return (
    <Image
      src="/logo.png"
      alt="Club Speologic Cristal"
      width={64}
      height={64}
      priority={priority}
      className={cn("size-16 object-contain", className)}
    />
  );
}
