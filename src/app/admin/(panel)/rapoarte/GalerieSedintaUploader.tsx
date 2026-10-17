"use client";

import { GalerieUploader as GalerieUploaderBase } from "@/app/admin/_components/GalerieUploader";
import { RAPOARTE_TURA_LIMITS } from "@/lib/rapoarte-tura";
import { uploadRaportTuraImage } from "./upload";

type GalerieSedintaUploaderProps = {
  name: string;
  defaultValue?: string[];
  onError?: (message: string) => void;
};

export function GalerieSedintaUploader(props: GalerieSedintaUploaderProps) {
  return (
    <GalerieUploaderBase
      {...props}
      maxImages={RAPOARTE_TURA_LIMITS.galerieSedinta}
      uploadImage={uploadRaportTuraImage}
    />
  );
}
