"use client";

import { RichTextEditor as RichTextEditorBase } from "@/app/admin/_components/RichTextEditor";
import { uploadEvenimentImage } from "./upload";

type RichTextEditorProps = {
  name: string;
  id?: string;
  defaultValue?: string;
  invalid?: boolean;
  onUploadError?: (message: string) => void;
};

export function RichTextEditor(props: RichTextEditorProps) {
  return (
    <RichTextEditorBase
      {...props}
      placeholder="Detalii despre eveniment: program, echipament, contact…"
      uploadImage={uploadEvenimentImage}
    />
  );
}
