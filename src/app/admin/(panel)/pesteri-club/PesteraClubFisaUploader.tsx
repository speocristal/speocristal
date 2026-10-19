"use client";

import { PESTERI_CLUB_LIMITS } from "@/lib/pesteri-club";
import { PesteraClubMediaUploader } from "./PesteraClubMediaUploader";
import { uploadPesteraClubFisa } from "./upload";

type PesteraClubFisaUploaderProps = {
  name: string;
  defaultValue?: string[];
  onError?: (message: string) => void;
};

export function PesteraClubFisaUploader(props: PesteraClubFisaUploaderProps) {
  return (
    <PesteraClubMediaUploader
      {...props}
      maxFiles={PESTERI_CLUB_LIMITS.fisaEchipare}
      addLabel="Adaugă fișă"
      previewAltPrefix="Fișă"
      uploadFile={uploadPesteraClubFisa}
    />
  );
}
