"use client";

import { GalerieUploader as GalerieUploaderBase } from "@/app/admin/_components/GalerieUploader";
import { NOUTATI_LIMITS } from "@/lib/noutati";
import { uploadNoutateImage } from "./upload";

type GalerieUploaderProps = {
  name: string;
  defaultValue?: string[];
  onError?: (message: string) => void;
};

export function GalerieUploader(props: GalerieUploaderProps) {
  return (
    <GalerieUploaderBase
      {...props}
      maxImages={NOUTATI_LIMITS.galerie}
      uploadImage={uploadNoutateImage}
    />
  );
}
