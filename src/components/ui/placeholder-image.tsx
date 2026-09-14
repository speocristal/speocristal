import Image from "next/image";
import { cn } from "@/lib/utils";

export type PlaceholderTone = "navy" | "forest" | "mist" | "paper";

export type PlaceholderImageProps = {
  src: string;
  alt: string;
  label?: string;
  tone?: PlaceholderTone;
  className?: string;
  imageClassName?: string;
  sizes?: string;
  priority?: boolean;
};

const toneStyles: Record<PlaceholderTone, string> = {
  navy: "bg-navy-900",
  forest: "bg-forest-800",
  mist: "bg-paper-200",
  paper: "bg-paper-100",
};

export function PlaceholderImage({
  src,
  alt,
  label,
  tone = "forest",
  className,
  imageClassName,
  sizes = "100vw",
  priority,
}: PlaceholderImageProps) {
  return (
    <div className={cn("relative overflow-hidden", toneStyles[tone], className)}>
      <Image
        src={src}
        alt={alt}
        fill
        sizes={sizes}
        priority={priority}
        className={cn("object-cover", imageClassName)}
      />
      {label ? <span className="sr-only">{label}</span> : null}
    </div>
  );
}
