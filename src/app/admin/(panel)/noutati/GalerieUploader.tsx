"use client";

import { useRef, useState } from "react";
import { ImagePlusIcon, Loader2Icon, XIcon } from "lucide-react";
import { Button } from "@/components/admin-ui/button";
import { NOUTATI_LIMITS } from "@/lib/noutati";
import { ACCEPTED_IMAGE_TYPES, uploadNoutateImage } from "./upload";

type GalerieUploaderProps = {
  name: string;
  defaultValue?: string[];
  onError?: (message: string) => void;
};

/** Galeria foto: încarcă în Storage și trimite URL-urile ca inputuri ascunse. */
export function GalerieUploader({ name, defaultValue = [], onError }: GalerieUploaderProps) {
  const [urls, setUrls] = useState<string[]>(defaultValue);
  const [pending, setPending] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const full = urls.length + pending >= NOUTATI_LIMITS.galerie;

  const addFiles = async (files: FileList | null) => {
    if (!files?.length) {
      return;
    }
    const room = NOUTATI_LIMITS.galerie - urls.length - pending;
    const selected = Array.from(files).slice(0, Math.max(room, 0));
    if (selected.length < files.length) {
      onError?.(`Galeria poate avea cel mult ${NOUTATI_LIMITS.galerie} imagini.`);
    }
    setPending((p) => p + selected.length);

    await Promise.all(
      selected.map(async (file) => {
        try {
          const url = await uploadNoutateImage(file);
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
            <li key={url} className="group relative aspect-square overflow-hidden rounded-md border bg-muted">
              {/* eslint-disable-next-line @next/next/no-img-element -- previzualizare, dimensiuni necunoscute */}
              <img
                src={url}
                alt={`Imagine ${index + 1}`}
                className="size-full object-cover"
                loading="lazy"
              />
              <Button
                type="button"
                variant="secondary"
                size="icon-xs"
                aria-label={`Scoate imaginea ${index + 1}`}
                className="absolute top-1 right-1 opacity-0 shadow-sm transition-opacity group-hover:opacity-100 focus-visible:opacity-100"
                onClick={() => remove(url)}
              >
                <XIcon />
              </Button>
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
          {urls.length}/{NOUTATI_LIMITS.galerie} · JPG, PNG, WebP, GIF, AVIF · max. 10 MB
        </span>
      </div>
    </div>
  );
}
