"use client";

import { useState } from "react";
import { PlusIcon, XIcon } from "lucide-react";
import { AdminRemoveMediaButton } from "@/app/admin/_components/AdminRemoveMediaButton";
import { Button } from "@/components/admin-ui/button";
import { Input } from "@/components/admin-ui/input";
import { NOUTATI_LIMITS } from "@/lib/noutati";
import { parseYoutubeVideoId, youtubeThumbnailUrl } from "@/lib/youtube";

type YoutubeVideosEditorProps = {
  name: string;
  defaultValue?: string[];
};

/** Link-uri YouTube; se salvează ca ID-uri video în formular. */
export function YoutubeVideosEditor({ name, defaultValue = [] }: YoutubeVideosEditorProps) {
  const [ids, setIds] = useState<string[]>(defaultValue);
  const [draft, setDraft] = useState("");
  const [inputError, setInputError] = useState<string | null>(null);

  const addLink = () => {
    const id = parseYoutubeVideoId(draft);
    if (!id) {
      setInputError("Link YouTube invalid. Ex.: https://www.youtube.com/watch?v=…");
      return;
    }
    if (ids.includes(id)) {
      setInputError("Acest video este deja în listă.");
      return;
    }
    if (ids.length >= NOUTATI_LIMITS.videouriYoutube) {
      setInputError(`Poți adăuga cel mult ${NOUTATI_LIMITS.videouriYoutube} video-uri.`);
      return;
    }
    setIds((current) => [...current, id]);
    setDraft("");
    setInputError(null);
  };

  const remove = (id: string) => setIds((current) => current.filter((v) => v !== id));

  return (
    <div className="grid gap-3">
      {ids.map((id) => (
        <input key={id} type="hidden" name={name} value={id} />
      ))}

      {ids.length > 0 ? (
        <ul className="grid grid-cols-2 gap-2 sm:grid-cols-3 md:grid-cols-4">
          {ids.map((id, index) => (
            <li key={id} className="relative aspect-video overflow-hidden rounded-md border bg-muted">
              {/* eslint-disable-next-line @next/next/no-img-element -- thumbnail YouTube */}
              <img
                src={youtubeThumbnailUrl(id)}
                alt={`Video YouTube ${index + 1}`}
                className="size-full object-cover"
                loading="lazy"
              />
              <AdminRemoveMediaButton
                title={`Scoți video-ul ${index + 1} din listă?`}
                onConfirm={() => remove(id)}
                trigger={
                  <Button
                    type="button"
                    variant="secondary"
                    size="icon-sm"
                    aria-label={`Scoate video-ul ${index + 1}`}
                    className="absolute top-1 right-1 shadow-sm"
                  />
                }
                triggerChildren={<XIcon />}
              />
            </li>
          ))}
        </ul>
      ) : null}

      <div className="flex flex-col gap-2 sm:flex-row sm:items-start">
        <Input
          type="url"
          inputMode="url"
          placeholder="https://www.youtube.com/watch?v=…"
          value={draft}
          disabled={ids.length >= NOUTATI_LIMITS.videouriYoutube}
          aria-invalid={Boolean(inputError)}
          onChange={(event) => {
            setDraft(event.target.value);
            setInputError(null);
          }}
          onKeyDown={(event) => {
            if (event.key === "Enter") {
              event.preventDefault();
              addLink();
            }
          }}
          className="sm:max-w-md"
        />
        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={ids.length >= NOUTATI_LIMITS.videouriYoutube || !draft.trim()}
          onClick={addLink}
        >
          <PlusIcon />
          Adaugă video
        </Button>
      </div>
      {inputError ? (
        <p className="text-sm text-destructive" role="alert">
          {inputError}
        </p>
      ) : null}
      <p className="text-xs text-muted-foreground">
        {ids.length}/{NOUTATI_LIMITS.videouriYoutube} · link YouTube sau youtu.be
      </p>
    </div>
  );
}
