"use client";

import { RichTextEditor as RichTextEditorBase } from "@/app/admin/_components/RichTextEditor";
import { uploadPesteraImage } from "./upload";

type RichTextEditorProps = {
  name: string;
  id?: string;
  defaultValue?: string;
  placeholder?: string;
  invalid?: boolean;
  onUploadError?: (message: string) => void;
};

export function RichTextEditor(props: RichTextEditorProps) {
  return (
    <RichTextEditorBase
      {...props}
      placeholder={props.placeholder ?? "Descrierea peșterii…"}
      uploadImage={uploadPesteraImage}
    />
  );
}
