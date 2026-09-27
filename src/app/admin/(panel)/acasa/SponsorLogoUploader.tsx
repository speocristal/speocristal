"use client";

import { useRef, useState } from "react";
import { ImagePlusIcon, Loader2Icon } from "lucide-react";
import { Button } from "@/components/admin-ui/button";
import { Input } from "@/components/admin-ui/input";
import {
  ACCEPTED_IMAGE_TYPES,
  uploadPaginaHeroImage,
} from "@/app/admin/_components/pagini-hero/upload";

type SponsorLogoUploaderProps = {
  name: string;
  defaultUrl?: string;
};

export function SponsorLogoUploader({ name, defaultUrl = "" }: SponsorLogoUploaderProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [url, setUrl] = useState(defaultUrl);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const onPick = async (file: File | undefined) => {
    if (!file) {
      return;
    }
    setUploading(true);
    setError(null);
    try {
      setUrl(await uploadPaginaHeroImage(file));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Încărcarea a eșuat.");
    } finally {
      setUploading(false);
    }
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
          Logo
        </Button>
        {url ? (
          // eslint-disable-next-line @next/next/no-img-element -- admin preview
          <img src={url} alt="" className="size-12 rounded-md border border-border object-contain bg-muted/30" />
        ) : (
          <span className="text-xs text-muted-foreground">Fără logo — se afișează numele</span>
        )}
      </div>
      <Input
        value={url}
        onChange={(event) => setUrl(event.target.value)}
        placeholder="URL logo (opțional)"
        className="text-xs"
      />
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
