"use client";

import { useActionState, useEffect, useState } from "react";
import { useAdminToast } from "@/app/admin/_components/AdminToast";
import Link from "next/link";
import { AlertCircleIcon, XIcon } from "lucide-react";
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
  NOUTATI_CATEGORII,
  NOUTATI_CATEGORIE_DEFAULT,
  NOUTATI_LIMITS,
  noutateCategorieValue,
  slugifyTitlu,
  type NoutateEntry,
} from "@/lib/noutati";
import { CoverUploader } from "./CoverUploader";
import { GalerieUploader } from "./GalerieUploader";
import { YoutubeGalerieEditor } from "@/app/admin/_components/YoutubeGalerieEditor";
import { galerieVideoFromDb } from "@/lib/galerie-video";
import { PesteriMultiSelect, type PesteraOption } from "./PesteriMultiSelect";
import { RichTextEditor } from "./RichTextEditor";
import { entryFormSyncKey } from "@/app/admin/_lib/entry-form-sync-key";
import type { NoutateFormState } from "./actions";

type NoutateFormProps = {
  action: (
    previous: NoutateFormState,
    formData: FormData,
  ) => Promise<NoutateFormState>;
  entry?: NoutateEntry;
  pesteraOptions: PesteraOption[];
  defaultPesteraIds?: number[];
  submitLabel: string;
};

export function NoutateForm({
  action,
  entry,
  pesteraOptions,
  defaultPesteraIds = [],
  submitLabel,
}: NoutateFormProps) {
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
    dataAfisata: entry?.data_afisata ?? "",
    categorie: entry ? noutateCategorieValue(entry) : NOUTATI_CATEGORIE_DEFAULT,
    imagineCoperta: entry?.imagine_coperta ?? "",
    continut: entry?.continut ?? "",
    galerie: entry?.galerie ?? [],
    videouriYoutube: galerieVideoFromDb(entry?.videouri_youtube),
    pesteraIds: defaultPesteraIds,
    publicat: entry?.publicat ?? false,
  };
  const pesteraKey = [...defaultPesteraIds].sort((a, b) => a - b).join(",");
  const syncKey = entryFormSyncKey(entry, pesteraKey);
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
        <Field data-invalid={Boolean(errors?.titlu) || undefined}>
          <FieldLabel htmlFor="titlu">Titlu</FieldLabel>
          <Input
            id="titlu"
            name="titlu"
            type="text"
            maxLength={NOUTATI_LIMITS.titlu}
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
            maxLength={NOUTATI_LIMITS.slug}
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
              Adresa pe site: /noutati/{slug || "…"}
            </FieldDescription>
          )}
        </Field>

        <Field data-invalid={Boolean(errors?.rezumat) || undefined}>
          <FieldLabel htmlFor="rezumat">Rezumat</FieldLabel>
          <Textarea
            id="rezumat"
            name="rezumat"
            rows={3}
            maxLength={NOUTATI_LIMITS.rezumat}
            defaultValue={values.rezumat}
            aria-invalid={Boolean(errors?.rezumat)}
          />
          {errors?.rezumat ? (
            <FieldError>{errors.rezumat}</FieldError>
          ) : (
            <FieldDescription>
              Apare pe card. Dacă lipsește, se folosește începutul conținutului.
            </FieldDescription>
          )}
        </Field>

        <Field data-invalid={Boolean(errors?.categorie) || undefined}>
          <FieldLabel htmlFor="categorie">Categorie</FieldLabel>
          <FieldDescription>
            Apare pe cardul din listă (în loc de „Jurnal”).
          </FieldDescription>
          <select
            id="categorie"
            name="categorie"
            defaultValue={values.categorie}
            aria-invalid={Boolean(errors?.categorie)}
            className="flex h-10 w-full max-w-md rounded-lg border border-input bg-transparent px-3 text-sm shadow-xs outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 aria-invalid:border-destructive"
          >
            {NOUTATI_CATEGORII.map(({ value, label }) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
          {errors?.categorie ? <FieldError>{errors.categorie}</FieldError> : null}
        </Field>

        <Field data-invalid={Boolean(errors?.dataAfisata) || undefined}>
          <FieldLabel htmlFor="dataAfisata">Data publicării</FieldLabel>
          <Input
            id="dataAfisata"
            name="dataAfisata"
            type="date"
            defaultValue={values.dataAfisata}
            aria-invalid={Boolean(errors?.dataAfisata)}
            className="w-fit"
          />
          {errors?.dataAfisata ? (
            <FieldError>{errors.dataAfisata}</FieldError>
          ) : (
            <FieldDescription>
              Dacă lași gol, se folosește data creării.
            </FieldDescription>
          )}
        </Field>

        <Field data-invalid={Boolean(errors?.imagineCoperta) || undefined}>
          <FieldLabel>Imagine de copertă</FieldLabel>
          <FieldDescription>
            Imaginea de pe cardul din listă și la share. Opțional.
          </FieldDescription>
          <CoverUploader
            name="imagineCoperta"
            defaultValue={values.imagineCoperta}
            onError={setUploadError}
          />
          {errors?.imagineCoperta ? (
            <FieldError>{errors.imagineCoperta}</FieldError>
          ) : null}
        </Field>

        <Field data-invalid={Boolean(errors?.continut) || undefined}>
          <FieldLabel htmlFor="continut">Detalii / Conținut</FieldLabel>
          <RichTextEditor
            key={syncKey}
            id="continut"
            name="continut"
            defaultValue={values.continut}
            invalid={Boolean(errors?.continut)}
            onUploadError={setUploadError}
          />
          {errors?.continut ? <FieldError>{errors.continut}</FieldError> : null}
        </Field>

        <Field data-invalid={Boolean(errors?.galerie) || undefined}>
          <FieldLabel>Galerie foto</FieldLabel>
          <FieldDescription>
            Imaginile apar la finalul articolului. Pentru imagini în text, folosește
            butonul din editor.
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
            Link-uri YouTube la finalul articolului — descriere pe card, ordine prin tragere.
          </FieldDescription>
          <YoutubeGalerieEditor
            key={`videouri-${fieldsKey}`}
            defaultValue={values.videouriYoutube}
            maxVideos={NOUTATI_LIMITS.videouriYoutube}
          />
          {errors?.videouriYoutube ? (
            <FieldError>{errors.videouriYoutube}</FieldError>
          ) : null}
        </Field>

        <Field data-invalid={Boolean(errors?.pesteraIds) || undefined}>
          <FieldLabel>Peșteri legate</FieldLabel>
          <FieldDescription>
            Alege peșterile despre care vorbește anunțul. Apar la finalul paginii publice.
          </FieldDescription>
          <PesteriMultiSelect
            key={syncKey}
            name="pesteraIds"
            options={pesteraOptions}
            defaultValue={values.pesteraIds}
          />
          {errors?.pesteraIds ? <FieldError>{errors.pesteraIds}</FieldError> : null}
        </Field>

        {uploadError ? (
          <FieldError className="flex items-center gap-2 rounded-lg border border-destructive/30 bg-destructive/5 px-3 py-2">
            <AlertCircleIcon className="size-4 shrink-0" />
            <span className="flex-1">{uploadError}</span>
            <Button
              type="button"
              variant="ghost"
              size="icon-xs"
              aria-label="Închide"
              onClick={() => setUploadError(null)}
            >
              <XIcon />
            </Button>
          </FieldError>
        ) : null}

        {state?.error ? (
          <FieldError className="flex items-center gap-2 rounded-lg border border-destructive/30 bg-destructive/5 px-3 py-2">
            <AlertCircleIcon className="size-4 shrink-0" />
            {state.error}
          </FieldError>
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
                Dacă debifezi, noutatea rămâne ca draft în admin și nu apare pe /noutati.
              </FieldDescription>
            </div>
          </div>
        </Field>

        <div className="flex flex-wrap items-center gap-2 border-t pt-6">
          <Button type="submit" disabled={pending}>
            {pending ? "Se salvează…" : submitLabel}
          </Button>
          <Button
            variant="ghost"
            nativeButton={false}
            render={<Link href="/admin/noutati" />}
          >
            Renunță
          </Button>
        </div>
      </FieldGroup>
    </form>
  );
}
