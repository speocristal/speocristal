"use client";

import { useRef, useState } from "react";
import { ImagePlusIcon, Loader2Icon, XIcon } from "lucide-react";
import { AdminRemoveMediaButton } from "@/app/admin/_components/AdminRemoveMediaButton";
import { Button } from "@/components/admin-ui/button";
import { ACCEPTED_IMAGE_TYPES, uploadPaginaHeroImage } from "./upload";

type HeroCoverUploaderProps = {
  name: string;
  defaultValue?: string | null;
  onError?: (message: string) => void;
};

export function HeroCoverUploader({
  name,
  defaultValue = null,
  onError,
}: HeroCoverUploaderProps) {
  const [url, setUrl] = useState(defaultValue ?? "");
  const [pending, setPending] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const addFile = async (files: FileList | null) => {
    const file = files?.[0];
    if (!file) {
      return;
    }
    setPending(true);
    try {
      setUrl(await uploadPaginaHeroImage(file));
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
      {url ? <input type="hidden" name={name} value={url} /> : null}
      <input
        ref={inputRef}
        type="file"
        accept={ACCEPTED_IMAGE_TYPES}
        className="hidden"
        onChange={(event) => void addFile(event.target.files)}
      />

      {url || pending ? (
        <div className="relative aspect-[16/9] max-w-md overflow-hidden rounded-md border bg-muted">
          {url && !pending ? (
            <>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={url} alt="Previzualizare header" className="size-full object-cover" />
              <AdminRemoveMediaButton
                title="Scoți imaginea personalizată din header?"
                onConfirm={() => setUrl("")}
                trigger={
                  <Button
                    type="button"
                    variant="secondary"
                    size="icon-sm"
                    aria-label="Scoate imaginea personalizată"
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

      <div className="flex flex-wrap items-center gap-3">
        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={pending}
          onClick={() => inputRef.current?.click()}
        >
          <ImagePlusIcon />
          {url ? "Schimbă imaginea" : "Încarcă imagine hero"}
        </Button>
        <span className="text-xs text-muted-foreground">
          Opțional — fără imagine se folosește cea implicită · JPG, PNG, WebP · max. 10 MB
        </span>
      </div>
    </div>
  );
}
