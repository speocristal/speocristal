"use client";

import { useRef, useState } from "react";
import { FileTextIcon, ImagePlusIcon, Loader2Icon, XIcon } from "lucide-react";
import { AdminRemoveMediaButton } from "@/app/admin/_components/AdminRemoveMediaButton";
import { Button } from "@/components/admin-ui/button";
import { isPesteraClubMediaPdf } from "@/lib/pesteri-club-fisa";
import { ACCEPTED_REGISTRU_MEDIA_TYPES } from "./upload";

type PesteraClubMediaUploaderProps = {
  name: string;
  defaultValue?: string[];
  maxFiles: number;
  addLabel: string;
  previewAltPrefix: string;
  uploadFile: (file: File) => Promise<string>;
  onError?: (message: string) => void;
};

export function PesteraClubMediaUploader({
  name,
  defaultValue = [],
  maxFiles,
  addLabel,
  previewAltPrefix,
  uploadFile,
  onError,
}: PesteraClubMediaUploaderProps) {
  const [urls, setUrls] = useState<string[]>(defaultValue);
  const [pending, setPending] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const full = urls.length + pending >= maxFiles;

  const addFiles = async (files: FileList | null) => {
    if (!files?.length) {
      return;
    }
    const room = maxFiles - urls.length - pending;
    const selected = Array.from(files).slice(0, Math.max(room, 0));
    if (selected.length < files.length) {
      onError?.(`Poți avea cel mult ${maxFiles} fișiere (imagini sau PDF).`);
    }
    setPending((p) => p + selected.length);

    await Promise.all(
      selected.map(async (file) => {
        try {
          const url = await uploadFile(file);
          setUrls((current) => (current.includes(url) ? current : [...current, url]));
        } catch (error) {
          onError?.(error instanceof Error ? error.message : "Încărcarea a eșuat.");
        } finally {
          setPending((p) => p - 1);
        }
      }),
    );

    if (inputRef.current) {
      inputRef.current.value = "";
    }
  };

  const remove = (url: string) => setUrls((current) => current.filter((u) => u !== url));

  return (
    <div className="grid gap-3">
      {urls.map((url) => (
        <input key={url} type="hidden" name={name} value={url} />
      ))}
      <input
        ref={inputRef}
        type="file"
        accept={ACCEPTED_REGISTRU_MEDIA_TYPES}
        multiple
        className="hidden"
        onChange={(event) => void addFiles(event.target.files)}
      />

      {urls.length > 0 || pending > 0 ? (
        <ul className="grid grid-cols-2 gap-2 sm:grid-cols-3 md:grid-cols-4">
          {urls.map((url, index) => (
            <li key={url} className="relative overflow-hidden rounded-md border bg-muted">
              {isPesteraClubMediaPdf(url) ? (
                <div className="flex aspect-[4/3] flex-col items-center justify-center gap-2 px-2 py-4 text-center">
                  <FileTextIcon className="size-8 text-muted-foreground" />
                  <span className="text-xs font-medium">PDF {index + 1}</span>
                </div>
              ) : (
                <div className="relative aspect-[4/3]">
                  {/* eslint-disable-next-line @next/next/no-img-element -- previzualizare admin */}
                  <img
                    src={url}
                    alt={`${previewAltPrefix} ${index + 1}`}
                    className="size-full object-contain"
                    loading="lazy"
                  />
                </div>
              )}
              <AdminRemoveMediaButton
                title={`Scoți ${previewAltPrefix.toLowerCase()} ${index + 1}?`}
                onConfirm={() => remove(url)}
                trigger={
                  <Button
                    type="button"
                    variant="secondary"
                    size="icon-sm"
                    aria-label={`Scoate ${index + 1}`}
                    className="absolute top-1 right-1 shadow-sm"
                  />
                }
                triggerChildren={<XIcon />}
              />
            </li>
          ))}
          {pending > 0
            ? Array.from({ length: pending }, (_, i) => (
                <li
                  key={`pending-${i}`}
                  className="flex aspect-[4/3] items-center justify-center rounded-md border bg-muted text-muted-foreground"
                >
                  <Loader2Icon className="size-5 animate-spin" />
                </li>
              ))
            : null}
        </ul>
      ) : null}

      <div className="flex flex-wrap items-center gap-3">
        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={full || pending > 0}
          onClick={() => inputRef.current?.click()}
        >
          <ImagePlusIcon />
          {addLabel}
        </Button>
        <span className="text-xs text-muted-foreground">
          Imagini sau PDF · max. {maxFiles} fișiere · 10–15 MB / fișier
        </span>
      </div>
    </div>
  );
}
