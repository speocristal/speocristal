"use client";

import { GalerieUploader as GalerieUploaderBase } from "@/app/admin/_components/GalerieUploader";
import { PESTERI_LIMITS } from "@/lib/pesteri";
import { uploadPesteraImage } from "./upload";

type GalerieUploaderProps = {
  name: string;
  defaultValue?: string[];
  onError?: (message: string) => void;
};

export function GalerieUploader(props: GalerieUploaderProps) {
  return (
    <GalerieUploaderBase
      {...props}
      maxImages={PESTERI_LIMITS.galerie}
      uploadImage={uploadPesteraImage}
    />
  );
}
