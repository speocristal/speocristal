import type { StaticImageData } from "next/image";
import { PlaceholderImage } from "@/components/ui/placeholder-image";

type DesktopOnlyPhotoProps = {
  src: string | StaticImageData;
  alt: string;
  sizes: string;
  className: string;
};

/** Imagini doar pe sm+ — randate în HTML (fără gate client) ca să nu „sare” grid-ul la hidratare. */
export function DesktopOnlyPhoto({ src, alt, sizes, className }: DesktopOnlyPhotoProps) {
  return (
    <div data-home-reveal="photo" className={className}>
      <PlaceholderImage src={src} alt={alt} tone="forest" className="absolute inset-0 size-full" sizes={sizes} />
    </div>
  );
}
