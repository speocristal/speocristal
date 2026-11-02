"use client";

import { useActionState, useEffect, useState } from "react";
import { useAdminToast } from "@/app/admin/_components/AdminToast";
import Link from "next/link";
import { AlertCircleIcon } from "lucide-react";
import { Button } from "@/components/admin-ui/button";
import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/admin-ui/field";
import { Input } from "@/components/admin-ui/input";
import { Textarea } from "@/components/admin-ui/textarea";
import {
  PESTERI_LIMITS,
  slugifyTitlu,
  type PesteraEntry,
} from "@/lib/pesteri";
import { CoverUploader } from "./CoverUploader";
import { GalerieUploader } from "./GalerieUploader";
import { YoutubeGalerieEditor } from "@/app/admin/_components/YoutubeGalerieEditor";
import { galerieVideoFromDb } from "@/lib/galerie-video";
import { RichTextEditor } from "./RichTextEditor";
import { entryFormSyncKey } from "@/app/admin/_lib/entry-form-sync-key";
import type { PesteraFormState } from "./actions";

type PesteraFormProps = {
  action: (
    previous: PesteraFormState,
    formData: FormData,
  ) => Promise<PesteraFormState>;
  entry?: PesteraEntry;
  submitLabel: string;
};

export function PesteraForm({ action, entry, submitLabel }: PesteraFormProps) {
  const { toast } = useAdminToast();
  const [state, formAction, pending] = useActionState(action, undefined);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [slugTouched, setSlugTouched] = useState(Boolean(entry?.slug));
  const [slug, setSlug] = useState(entry?.slug ?? slugifyTitlu(entry?.titlu ?? ""));
  const errors = state?.fieldErrors;

  const values = state?.values ?? {
    titlu: entry?.titlu ?? "",
    slug: entry?.slug ?? "",
    rezumat: entry?.rezumat ?? "",
    locatie: entry?.locatie ?? "",
    descriere: entry?.descriere ?? "",
    imagineCoperta: entry?.imagine_coperta ?? "",
    galerie: entry?.galerie ?? [],
    videouriYoutube: galerieVideoFromDb(entry?.videouri_youtube),
    dezvoltareM: entry?.dezvoltare_m ?? null,
    denivelareTotalM: entry?.denivelare_total_m ?? null,
    denivelarePozitivaM: entry?.denivelare_pozitiva_m ?? null,
    denivelareNegativaM: entry?.denivelare_negativa_m ?? null,
    extensieM: entry?.extensie_m ?? null,
    altitudineAbsolutaM: entry?.altitudine_absoluta_m ?? null,
    altitudineRelativaM: entry?.altitudine_relativa_m ?? null,
    publicat: entry?.publicat ?? false,
  };
  const syncKey = entryFormSyncKey(entry);
  const fieldsKey = state?.values ? JSON.stringify(state.values) : syncKey;

  useEffect(() => {
    if (state?.values) {
      return;
    }
    setSlug(entry?.slug ?? slugifyTitlu(entry?.titlu ?? ""));
    setSlugTouched(Boolean(entry?.slug));
  }, [syncKey, entry?.slug, entry?.titlu, state?.values]);

  useEffect(() => {
    if (state?.error) {
      toast({ title: "Nu s-a putut salva", description: state.error, variant: "error" });
    }
  }, [state?.error, toast]);

  useEffect(() => {
    if (!errors) {
      return;
    }
    const message = Object.values(errors).find((value) => typeof value === "string" && value);
    if (message) {
      toast({ title: "Verifică formularul", description: message, variant: "error" });
    }
  }, [errors, toast]);

  useEffect(() => {
    if (uploadError) {
      toast({ title: "Problemă la încărcare", description: uploadError, variant: "error" });
    }
  }, [uploadError, toast]);

  return (
    <form action={formAction}>
      <FieldGroup key={fieldsKey}>
        {state?.error ? (
          <p className="flex items-start gap-2 rounded-md border border-destructive/40 bg-destructive/5 px-3 py-2 text-sm text-destructive">
            <AlertCircleIcon className="mt-0.5 size-4 shrink-0" />
            {state.error}
          </p>
        ) : null}

        <Field data-invalid={Boolean(errors?.titlu) || undefined}>
          <FieldLabel htmlFor="titlu">Nume peșteră</FieldLabel>
          <Input
            id="titlu"
            name="titlu"
            type="text"
            maxLength={PESTERI_LIMITS.titlu}
            required
            autoFocus={!entry}
            defaultValue={values.titlu}
            aria-invalid={Boolean(errors?.titlu)}
            onChange={(event) => {
              if (!slugTouched) {
                setSlug(slugifyTitlu(event.target.value));
              }
            }}
          />
          {errors?.titlu ? <FieldError>{errors.titlu}</FieldError> : null}
        </Field>

        <Field data-invalid={Boolean(errors?.slug) || undefined}>
          <FieldLabel htmlFor="slug">Slug</FieldLabel>
          <Input
            id="slug"
            name="slug"
            type="text"
            maxLength={PESTERI_LIMITS.slug}
            required
            value={slug}
            aria-invalid={Boolean(errors?.slug)}
            onChange={(event) => {
              setSlugTouched(true);
              setSlug(event.target.value);
            }}
          />
          {errors?.slug ? (
            <FieldError>{errors.slug}</FieldError>
          ) : (
            <FieldDescription>
              Adresa pe site: /pesteri/{slug || "…"}
            </FieldDescription>
          )}
        </Field>

        <Field data-invalid={Boolean(errors?.locatie) || undefined}>
          <FieldLabel htmlFor="locatie">Locație</FieldLabel>
          <Input
            id="locatie"
            name="locatie"
            type="text"
            maxLength={PESTERI_LIMITS.locatie}
            defaultValue={values.locatie}
            aria-invalid={Boolean(errors?.locatie)}
            placeholder="ex. Munții Apuseni, Bihor"
          />
          {errors?.locatie ? <FieldError>{errors.locatie}</FieldError> : null}
        </Field>

        <div className="rounded-lg border border-border/80 bg-muted/30 p-4 sm:p-5">
          <p className="text-sm font-medium">Date tehnice</p>
          <p className="mt-1 text-sm text-muted-foreground">
            Opțional. Apare pe card (cu iconițe pe imagine) și în lista din pagina peșterii.
            Toate valorile sunt în metri.
          </p>
          <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <Field data-invalid={Boolean(errors?.dezvoltareM) || undefined}>
              <FieldLabel htmlFor="dezvoltareM">Dezvoltare</FieldLabel>
              <Input
                id="dezvoltareM"
                name="dezvoltareM"
                type="number"
                min={0}
                step={1}
                inputMode="numeric"
                placeholder="ex. 44"
                defaultValue={values.dezvoltareM ?? ""}
                aria-invalid={Boolean(errors?.dezvoltareM)}
              />
              {errors?.dezvoltareM ? <FieldError>{errors.dezvoltareM}</FieldError> : null}
            </Field>
            <Field data-invalid={Boolean(errors?.denivelareTotalM) || undefined}>
              <FieldLabel htmlFor="denivelareTotalM">Denivelare totală</FieldLabel>
              <Input
                id="denivelareTotalM"
                name="denivelareTotalM"
                type="number"
                min={0}
                step={1}
                inputMode="numeric"
                placeholder="ex. 7"
                defaultValue={values.denivelareTotalM ?? ""}
                aria-invalid={Boolean(errors?.denivelareTotalM)}
              />
              {errors?.denivelareTotalM ? (
                <FieldError>{errors.denivelareTotalM}</FieldError>
              ) : null}
            </Field>
            <Field data-invalid={Boolean(errors?.denivelarePozitivaM) || undefined}>
              <FieldLabel htmlFor="denivelarePozitivaM">Denivelare pozitivă (+)</FieldLabel>
              <Input
                id="denivelarePozitivaM"
                name="denivelarePozitivaM"
                type="number"
                min={0}
                step={1}
                inputMode="numeric"
                placeholder="ex. 6"
                defaultValue={values.denivelarePozitivaM ?? ""}
                aria-invalid={Boolean(errors?.denivelarePozitivaM)}
              />
              {errors?.denivelarePozitivaM ? (
                <FieldError>{errors.denivelarePozitivaM}</FieldError>
              ) : null}
            </Field>
            <Field data-invalid={Boolean(errors?.denivelareNegativaM) || undefined}>
              <FieldLabel htmlFor="denivelareNegativaM">Denivelare negativă (−)</FieldLabel>
              <Input
                id="denivelareNegativaM"
                name="denivelareNegativaM"
                type="number"
                min={0}
                step={1}
                inputMode="numeric"
                placeholder="ex. 1"
                defaultValue={values.denivelareNegativaM ?? ""}
                aria-invalid={Boolean(errors?.denivelareNegativaM)}
              />
              {errors?.denivelareNegativaM ? (
                <FieldError>{errors.denivelareNegativaM}</FieldError>
              ) : (
                <FieldDescription>Introdu magnitudinea (fără semn minus).</FieldDescription>
              )}
            </Field>
            <Field data-invalid={Boolean(errors?.extensieM) || undefined}>
              <FieldLabel htmlFor="extensieM">Extensie</FieldLabel>
              <Input
                id="extensieM"
                name="extensieM"
                type="number"
                min={0}
                step={1}
                inputMode="numeric"
                defaultValue={values.extensieM ?? ""}
                aria-invalid={Boolean(errors?.extensieM)}
              />
              {errors?.extensieM ? <FieldError>{errors.extensieM}</FieldError> : null}
            </Field>
            <Field data-invalid={Boolean(errors?.altitudineAbsolutaM) || undefined}>
              <FieldLabel htmlFor="altitudineAbsolutaM">Altitudine absolută</FieldLabel>
              <Input
                id="altitudineAbsolutaM"
                name="altitudineAbsolutaM"
                type="number"
                min={0}
                step={1}
                inputMode="numeric"
                placeholder="ex. 356"
                defaultValue={values.altitudineAbsolutaM ?? ""}
                aria-invalid={Boolean(errors?.altitudineAbsolutaM)}
              />
              {errors?.altitudineAbsolutaM ? (
                <FieldError>{errors.altitudineAbsolutaM}</FieldError>
              ) : null}
            </Field>
            <Field data-invalid={Boolean(errors?.altitudineRelativaM) || undefined}>
              <FieldLabel htmlFor="altitudineRelativaM">Altitudine relativă</FieldLabel>
              <Input
                id="altitudineRelativaM"
                name="altitudineRelativaM"
                type="number"
                min={0}
                step={1}
                inputMode="numeric"
                defaultValue={values.altitudineRelativaM ?? ""}
                aria-invalid={Boolean(errors?.altitudineRelativaM)}
              />
              {errors?.altitudineRelativaM ? (
                <FieldError>{errors.altitudineRelativaM}</FieldError>
              ) : null}
            </Field>
          </div>
        </div>

        <Field data-invalid={Boolean(errors?.rezumat) || undefined}>
          <FieldLabel htmlFor="rezumat">Rezumat</FieldLabel>
          <Textarea
            id="rezumat"
            name="rezumat"
            rows={3}
            maxLength={PESTERI_LIMITS.rezumat}
            defaultValue={values.rezumat}
            aria-invalid={Boolean(errors?.rezumat)}
          />
          {errors?.rezumat ? (
            <FieldError>{errors.rezumat}</FieldError>
          ) : (
            <FieldDescription>
              Apare pe card. Dacă lipsește, se folosește începutul descrierii.
            </FieldDescription>
          )}
        </Field>

        <Field data-invalid={Boolean(errors?.imagineCoperta) || undefined}>
          <FieldLabel>Imagine copertă</FieldLabel>
          <CoverUploader
            name="imagineCoperta"
            defaultValue={values.imagineCoperta || null}
            onError={setUploadError}
          />
          {errors?.imagineCoperta ? (
            <FieldError>{errors.imagineCoperta}</FieldError>
          ) : (
            <FieldDescription>
              Opțional. Apasă X pentru a o scoate, apoi Salvează. Poți folosi galeria de mai jos
              dacă nu vrei copertă separată.
            </FieldDescription>
          )}
        </Field>

        <Field data-invalid={Boolean(errors?.descriere) || undefined}>
          <FieldLabel htmlFor="descriere">Descriere</FieldLabel>
          <FieldDescription>
            Text formatat și imagini inline. Poți salva și doar cu copertă sau galerie — nu
            e obligatoriu dacă ai deja rezumat sau imagini. Galeria de sus a paginii e mai jos.
          </FieldDescription>
          <RichTextEditor
            key={syncKey}
            id="descriere"
            name="descriere"
            defaultValue={values.descriere}
            invalid={Boolean(errors?.descriere)}
            onUploadError={setUploadError}
          />
          {errors?.descriere ? <FieldError>{errors.descriere}</FieldError> : null}
        </Field>

        <Field data-invalid={Boolean(errors?.galerie) || undefined}>
          <FieldLabel>Galerie foto</FieldLabel>
          <FieldDescription>
            Mosaicul de la începutul paginii. Pentru imagini în text, folosește butonul din
            editor.
          </FieldDescription>
          <GalerieUploader
            name="galerie"
            defaultValue={values.galerie}
            onError={setUploadError}
          />
          {errors?.galerie ? <FieldError>{errors.galerie}</FieldError> : null}
        </Field>

        <Field data-invalid={Boolean(errors?.videouriYoutube) || undefined}>
          <FieldLabel>Galerie video (YouTube)</FieldLabel>
          <FieldDescription>
            Link-uri YouTube pe pagina peșterii — descriere pe card, ordine prin tragere.
          </FieldDescription>
          <YoutubeGalerieEditor
            key={`videouri-${fieldsKey}`}
            defaultValue={values.videouriYoutube}
            maxVideos={PESTERI_LIMITS.videouriYoutube}
          />
          {errors?.videouriYoutube ? (
            <FieldError>{errors.videouriYoutube}</FieldError>
          ) : null}
        </Field>

        {uploadError ? (
          <p className="text-sm text-destructive" role="alert">
            {uploadError}
          </p>
        ) : null}

        <Field>
          <div className="flex items-start gap-3">
            <input
              id="publicat"
              name="publicat"
              type="checkbox"
              value="1"
              defaultChecked={values.publicat}
              className="mt-1 size-4 rounded border-input"
            />
            <div>
              <FieldLabel htmlFor="publicat" className="cursor-pointer">
                Publicat pe site
              </FieldLabel>
              <FieldDescription>
                Dacă debifezi, peștera rămâne ca draft în admin și nu apare pe /pesteri.
              </FieldDescription>
            </div>
          </div>
        </Field>

        <div className="flex flex-wrap items-center gap-3 pt-2">
          <Button type="submit" disabled={pending}>
            {pending ? "Se salvează…" : submitLabel}
          </Button>
          <Button variant="ghost" nativeButton={false} render={<Link href="/admin/pesteri" />}>
            Renunță
          </Button>
        </div>
      </FieldGroup>
    </form>
  );
}
