import type { StaticImageData } from "next/image";
import { PlaceholderImage } from "@/components/ui/placeholder-image";

type DesktopOnlyPhotoProps = {
  src: string | StaticImageData;
  alt: string;
  sizes: string;
  className: string;
  imageClassName?: string;
  scrim?: boolean;
};

/** Imagini doar pe sm+ — randate în HTML (fără gate client) ca să nu „sare” grid-ul la hidratare. */
export function DesktopOnlyPhoto({
  src,
  alt,
  sizes,
  className,
  imageClassName,
  scrim = false,
}: DesktopOnlyPhotoProps) {
  return (
    <div data-home-reveal="photo" className={className}>
      <PlaceholderImage
        src={src}
        alt={alt}
        tone="forest"
        className="absolute inset-0 size-full"
        imageClassName={imageClassName}
        sizes={sizes}
      />
      {scrim ? (
        <div aria-hidden className="pointer-events-none absolute inset-0 z-[1] bg-[#2c3028]/25" />
      ) : null}
    </div>
  );
}
