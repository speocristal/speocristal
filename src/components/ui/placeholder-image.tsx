import type { StaticImageData } from "next/image";
import Image from "next/image";
import { cn } from "@/lib/utils";

export type PlaceholderTone = "navy" | "forest" | "mist" | "paper";

export type PlaceholderImageProps = {
  src: string | StaticImageData;
  alt: string;
  label?: string;
  tone?: PlaceholderTone;
  className?: string;
  imageClassName?: string;
  sizes?: string;
  priority?: boolean;
  /** Pornește descărcarea imediat (pentru imagini tăiate de un părinte cu overflow clip, unde lazy nu se declanșează la timp). */
  eager?: boolean;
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
  eager,
}: PlaceholderImageProps) {
  const imageSrc =
    typeof src === "string" ? src.trim() || null : src?.src ? src : null;

  return (
    <div className={cn("relative overflow-hidden", toneStyles[tone], className)}>
      {imageSrc ? (
        <Image
          src={imageSrc}
          alt={alt}
          fill
          sizes={sizes}
          quality={75}
          priority={priority}
          loading={priority ? undefined : eager ? "eager" : "lazy"}
          fetchPriority={priority ? "high" : "auto"}
          placeholder={typeof src === "object" && "blurDataURL" in src ? "blur" : undefined}
          blurDataURL={
            typeof src === "object" && "blurDataURL" in src ? src.blurDataURL : undefined
          }
          className={cn("object-cover", imageClassName)}
        />
      ) : null}
      {label ? <span className="sr-only">{label}</span> : null}
    </div>
  );
}
