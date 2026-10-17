"use client";

import { GalerieUploader as GalerieUploaderBase } from "@/app/admin/_components/GalerieUploader";
import { RAPOARTE_TURA_LIMITS } from "@/lib/rapoarte-tura";
import { uploadRaportTuraImage } from "./upload";

type GalerieUploaderProps = {
  name: string;
  defaultValue?: string[];
  maxImages?: number;
  onError?: (message: string) => void;
};

export function GalerieUploader({
  maxImages = RAPOARTE_TURA_LIMITS.galerie,
  ...props
}: GalerieUploaderProps) {
  return (
    <GalerieUploaderBase
      {...props}
      maxImages={maxImages}
      uploadImage={uploadRaportTuraImage}
    />
  );
}
