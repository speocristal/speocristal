"use client";

import type { StaticImageData } from "next/image";
import { PlaceholderImage } from "@/components/ui/placeholder-image";
import { useDesktopImages } from "./useDesktopImages";

type DesktopOnlyPhotoProps = {
  src: string | StaticImageData;
  alt: string;
  sizes: string;
  className: string;
};

export function DesktopOnlyPhoto({ src, alt, sizes, className }: DesktopOnlyPhotoProps) {
  const showImage = useDesktopImages();

  return (
    <div data-home-reveal="photo" className={className}>
      {showImage ? (
        <PlaceholderImage src={src} alt={alt} tone="forest" className="absolute inset-0 size-full" sizes={sizes} />
      ) : null}
    </div>
  );
}
