"use client";

import { useEffect, useRef, useState } from "react";
import { ImagePlusIcon, Loader2Icon, XIcon } from "lucide-react";
import { AdminRemoveMediaButton } from "@/app/admin/_components/AdminRemoveMediaButton";
import { Button } from "@/components/admin-ui/button";
import { ACCEPTED_IMAGE_TYPES, uploadRaportTuraImage } from "./upload";

type CoverUploaderProps = {
  name: string;
  defaultValue?: string | null;
  onError?: (message: string) => void;
  /** Text pentru previzualizare și dialog ștergere. */
  imageLabel?: string;
};

export function CoverUploader({
  name,
  defaultValue = null,
  onError,
  imageLabel = "Imagine de copertă",
}: CoverUploaderProps) {
  const [url, setUrl] = useState(defaultValue ?? "");
  const [pending, setPending] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setUrl(defaultValue ?? "");
  }, [defaultValue]);

  const addFile = async (files: FileList | null) => {
    const file = files?.[0];
    if (!file) {
      return;
    }
    setPending(true);
    try {
      setUrl(await uploadRaportTuraImage(file));
    } catch (error) {
      onError?.(error instanceof Error ? error.message : "Încărcarea a eșuat.");
    } finally {
      setPending(false);
      if (inputRef.current) {
        inputRef.current.value = "";
      }
    }
  };

  return (
    <div className="grid gap-3">
      <input type="hidden" name={name} value={url} />
      <input
        ref={inputRef}
        type="file"
        accept={ACCEPTED_IMAGE_TYPES}
        className="hidden"
        onChange={(event) => void addFile(event.target.files)}
      />

      {url || pending ? (
        <div className="relative aspect-[16/9] max-w-sm overflow-hidden rounded-md border bg-muted">
          {url && !pending ? (
            <>
              {/* eslint-disable-next-line @next/next/no-img-element -- previzualizare */}
              <img src={url} alt={imageLabel} className="size-full object-cover" />
              <AdminRemoveMediaButton
                title={`Scoți ${imageLabel.toLowerCase()}?`}
                onConfirm={() => setUrl("")}
                trigger={
                  <Button
                    type="button"
                    variant="secondary"
                    size="icon-sm"
                    aria-label={`Scoate ${imageLabel.toLowerCase()}`}
                    className="absolute top-1 right-1 shadow-sm"
                  />
                }
                triggerChildren={<XIcon />}
              />
            </>
          ) : (
            <div className="flex size-full items-center justify-center text-muted-foreground">
              <Loader2Icon className="size-5 animate-spin" />
            </div>
          )}
        </div>
      ) : null}

      <div className="flex items-center gap-3">
        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={pending}
          onClick={() => inputRef.current?.click()}
        >
          <ImagePlusIcon />
          {url ? "Schimbă imaginea" : "Adaugă imagine"}
        </Button>
        <span className="text-xs text-muted-foreground">
          JPG, PNG, WebP · max. 10 MB
        </span>
      </div>
    </div>
  );
}
