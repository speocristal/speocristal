"use client";

import { GalerieUploader as GalerieUploaderBase } from "@/app/admin/_components/GalerieUploader";
import { ARTICOLE_MEMBRU_LIMITS } from "@/lib/articol-membru";
import { uploadArticolMembruImage } from "./upload";

type GalerieUploaderProps = {
  name: string;
  defaultValue?: string[];
  maxImages?: number;
  onError?: (message: string) => void;
};

export function GalerieUploader({
  maxImages = ARTICOLE_MEMBRU_LIMITS.galerie,
  ...props
}: GalerieUploaderProps) {
  return (
    <GalerieUploaderBase
      {...props}
      maxImages={maxImages}
      uploadImage={uploadArticolMembruImage}
    />
  );
}