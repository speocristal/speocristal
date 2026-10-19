"use client";

import { PESTERI_CLUB_LIMITS } from "@/lib/pesteri-club";
import { PesteraClubMediaUploader } from "./PesteraClubMediaUploader";
import { uploadPesteraClubHarta } from "./upload";

type PesteraClubHartaUploaderProps = {
  name: string;
  defaultValue?: string[];
  onError?: (message: string) => void;
};

export function PesteraClubHartaUploader(props: PesteraClubHartaUploaderProps) {
  return (
    <PesteraClubMediaUploader
      {...props}
      maxFiles={PESTERI_CLUB_LIMITS.harta}
      addLabel="Adaugă hartă"
      previewAltPrefix="Hartă"
      uploadFile={uploadPesteraClubHarta}
    />
  );
}
