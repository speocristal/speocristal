"use client";

import { useEffect, useRef, useState } from "react";
import { ImagePlusIcon, Loader2Icon, Trash2Icon } from "lucide-react";
import { AdminRemoveMediaButton } from "@/app/admin/_components/AdminRemoveMediaButton";
import { Button } from "@/components/admin-ui/button";
import {
  ACCEPTED_IMAGE_TYPES,
  uploadPaginaHeroImage,
} from "@/app/admin/_components/pagini-hero/upload";
import { isAllowedPublicImageUrl } from "@/lib/storage-images";

type SponsorLogoUploaderProps = {
  name: string;
  defaultUrl?: string;
  onError?: (message: string | null) => void;
  onUrlChange?: (url: string) => void;
};

function normalizeStoredLogoUrl(value: string) {
  const trimmed = value.trim();
  if (!trimmed) {
    return "";
  }
  if (isAllowedPublicImageUrl(trimmed)) {
    return trimmed;
  }
  return "";
}

export function SponsorLogoUploader({
  name,
  defaultUrl = "",
  onError,
  onUrlChange,
}: SponsorLogoUploaderProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [url, setUrl] = useState(() => normalizeStoredLogoUrl(defaultUrl));
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const hadInvalidDefault =
    defaultUrl.trim().length > 0 && normalizeStoredLogoUrl(defaultUrl) === "";

  useEffect(() => {
    setUrl(normalizeStoredLogoUrl(defaultUrl));
  }, [defaultUrl]);

  useEffect(() => {
    onError?.(error);
  }, [error, onError]);

  const onPick = async (file: File | undefined) => {
    if (!file) {
      return;
    }
    setUploading(true);
    setError(null);
    try {
      const next = await uploadPaginaHeroImage(file);
      setUrl(next);
      onUrlChange?.(next);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Încărcarea a eșuat.");
    } finally {
      setUploading(false);
    }
  };

  const clearLogo = () => {
    setUrl("");
    setError(null);
    onUrlChange?.("");
  };

  return (
    <div className="space-y-2">
      <input type="hidden" name={name} value={url} />
      <div className="flex flex-wrap items-center gap-2">
        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={uploading}
          onClick={() => inputRef.current?.click()}
        >
          {uploading ? <Loader2Icon className="animate-spin" /> : <ImagePlusIcon />}
          {url ? "Schimbă logo" : "Încarcă logo"}
        </Button>
        {url ? (
          <>
            {/* eslint-disable-next-line @next/next/no-img-element -- admin preview */}
            <img
              src={url}
              alt=""
              className="size-12 rounded-md border border-border object-contain bg-muted/30"
            />
            <AdminRemoveMediaButton
              title="Elimini logo-ul sponsorului?"
              onConfirm={clearLogo}
              trigger={
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-sm"
                  className="text-muted-foreground hover:text-destructive"
                  aria-label="Elimină logo"
                />
              }
              triggerChildren={<Trash2Icon />}
            />
          </>
        ) : (
          <span className="text-xs text-muted-foreground">Fără logo — se afișează numele</span>
        )}
      </div>
      {hadInvalidDefault && !url ? (
        <p className="text-xs text-amber-800 dark:text-amber-200">
          Logo-ul anterior nu era valid. Încarcă o imagine (PNG, JPG…) din calculator — nu un link
          de site.
        </p>
      ) : null}
      <p className="text-xs text-muted-foreground">
        Doar fișiere încărcate aici sunt acceptate la salvare (max. 10 MB).
      </p>
      <input
        ref={inputRef}
        type="file"
        accept={ACCEPTED_IMAGE_TYPES}
        className="sr-only"
        onChange={(event) => void onPick(event.target.files?.[0])}
      />
      {error ? <p className="text-xs text-destructive">{error}</p> : null}
    </div>
  );
}
