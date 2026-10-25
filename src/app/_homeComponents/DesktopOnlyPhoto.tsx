import type { StaticImageData } from "next/image";
import { DeferredPlaceholderImage } from "@/components/ui/deferred-placeholder-image";

type DesktopOnlyPhotoProps = {
  src: string | StaticImageData;
  alt: string;
  sizes: string;
  className: string;
  imageClassName?: string;
  scrim?: boolean;
};

/**
 * Imagini doar pe sm+ — containerul e în HTML (fără gate client, grid-ul nu „sare” la hidratare),
 * dar <img> se montează doar când intră în viewport: pe mobil (display:none) nu se descarcă deloc.
 */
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
      <DeferredPlaceholderImage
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
