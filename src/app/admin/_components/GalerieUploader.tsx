"use client";

import { useRef, useState } from "react";
import { ImagePlusIcon, Loader2Icon, XIcon } from "lucide-react";
import { AdminRemoveMediaButton } from "@/app/admin/_components/AdminRemoveMediaButton";
import { Button } from "@/components/admin-ui/button";
import { ACCEPTED_IMAGE_TYPES } from "@/app/admin/(panel)/noutati/upload";

type GalerieUploaderProps = {
  name: string;
  defaultValue?: string[];
  maxImages: number;
  uploadImage: (file: File) => Promise<string>;
  onError?: (message: string) => void;
};

/** Galerie foto: upload în Storage + inputuri ascunse pentru formular. */
export function GalerieUploader({
  name,
  defaultValue = [],
  maxImages,
  uploadImage,
  onError,
}: GalerieUploaderProps) {
  const [urls, setUrls] = useState<string[]>(defaultValue);
  const [pending, setPending] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const full = urls.length + pending >= maxImages;

  const addFiles = async (files: FileList | null) => {
    if (!files?.length) {
      return;
    }
    const room = maxImages - urls.length - pending;
    const selected = Array.from(files).slice(0, Math.max(room, 0));
    if (selected.length < files.length) {
      onError?.(`Galeria poate avea cel mult ${maxImages} imagini.`);
    }
    setPending((p) => p + selected.length);

    await Promise.all(
      selected.map(async (file) => {
        try {
          const url = await uploadImage(file);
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
        accept={ACCEPTED_IMAGE_TYPES}
        multiple
        className="hidden"
        onChange={(event) => void addFiles(event.target.files)}
      />

      {urls.length > 0 || pending > 0 ? (
        <ul className="grid grid-cols-3 gap-2 sm:grid-cols-4 md:grid-cols-5">
          {urls.map((url, index) => (
            <li key={url} className="relative aspect-square overflow-hidden rounded-md border bg-muted">
              {/* eslint-disable-next-line @next/next/no-img-element -- previzualizare */}
              <img
                src={url}
                alt={`Imagine ${index + 1}`}
                className="size-full object-cover"
                loading="lazy"
              />
              <AdminRemoveMediaButton
                title={`Scoți imaginea ${index + 1} din galerie?`}
                onConfirm={() => remove(url)}
                trigger={
                  <Button
                    type="button"
                    variant="secondary"
                    size="icon-sm"
                    aria-label={`Scoate imaginea ${index + 1}`}
                    className="absolute top-1 right-1 cursor-pointer shadow-sm"
                  />
                }
                triggerChildren={<XIcon />}
              />
            </li>
          ))}
          {Array.from({ length: pending }).map((_, i) => (
            <li
              key={`pending-${i}`}
              className="flex aspect-square items-center justify-center rounded-md border border-dashed bg-muted/50 text-muted-foreground"
            >
              <Loader2Icon className="size-5 animate-spin" />
            </li>
          ))}
        </ul>
      ) : null}

      <div className="flex items-center gap-3">
        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={full}
          onClick={() => inputRef.current?.click()}
        >
          <ImagePlusIcon />
          Adaugă imagini
        </Button>
        <span className="text-xs text-muted-foreground">
          {urls.length}/{maxImages} · JPG, PNG, WebP, GIF, AVIF · max. 10 MB
        </span>
      </div>
    </div>
  );
}
